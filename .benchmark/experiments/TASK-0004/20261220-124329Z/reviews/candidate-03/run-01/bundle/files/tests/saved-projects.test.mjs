import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const directory = await mkdtemp(join(tmpdir(), "elce-saved-test-"));
let prisma;
let auth = null;
let saveProject;
let unsaveProject;
let getProfile;
let listProjects;
let getProject;

globalThis.savedTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.savedTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.savedTest.getAuthUser",
      "@/lib/validators": new URL("../src/lib/validators.ts", import.meta.url).href,
      "@/lib/difficulty": new URL("../src/lib/difficulty.ts", import.meta.url).href,
    };
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
});

before(async () => {
  const databaseUrl = `file:${join(directory, "test.db")}`;
  const migration = spawnSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: root,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);
  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.savedTest.prisma = prisma;
  ({ PUT: saveProject, DELETE: unsaveProject } = await import("../src/app/api/projects/[id]/save/route.ts"));
  ({ GET: getProfile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ GET: listProjects } = await import("../src/app/api/projects/route.ts"));
  ({ GET: getProject } = await import("../src/app/api/projects/[id]/route.ts"));

  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "other", name: "Other", email: "other@example.test", password: "hash" },
  ] });
  await prisma.craftProject.createMany({ data: [
    { id: "pub", authorId: "owner", title: "Published", description: "Published", category: "pottery", status: "PUBLISHED" },
    { id: "draft", authorId: "owner", title: "Draft", description: "Draft", category: "pottery", status: "DRAFT" },
  ] });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });

test("save/unsave requires authentication and is idempotent", async () => {
  auth = null;
  assert.equal((await saveProject(new Request("http://localhost"), params("pub"))).status, 401);
  assert.equal((await unsaveProject(new Request("http://localhost"), params("pub"))).status, 401);

  auth = { sub: "other" };
  assert.equal((await saveProject(new Request("http://localhost"), params("pub"))).status, 200);
  assert.equal((await saveProject(new Request("http://localhost"), params("pub"))).status, 200);
  assert.equal(await prisma.savedProject.count({ where: { userId: "other", projectId: "pub" } }), 1);

  assert.equal((await unsaveProject(new Request("http://localhost"), params("pub"))).status, 200);
  assert.equal((await unsaveProject(new Request("http://localhost"), params("pub"))).status, 200);
  assert.equal(await prisma.savedProject.count({ where: { userId: "other", projectId: "pub" } }), 0);
});

test("cannot save unpublished or missing projects", async () => {
  auth = { sub: "other" };
  assert.equal((await saveProject(new Request("http://localhost"), params("draft"))).status, 404);
  assert.equal((await saveProject(new Request("http://localhost"), params("missing"))).status, 404);
  assert.equal(await prisma.savedProject.count(), 0);
});

test("saved projects are private to owner profile and only include published projects", async () => {
  auth = { sub: "other" };
  await saveProject(new Request("http://localhost"), params("pub"));
  await prisma.savedProject.create({ data: { userId: "other", projectId: "draft" } });

  const ownProfile = await getProfile(new Request("http://localhost/api/users/other"), params("other"));
  const ownUser = (await ownProfile.json()).user;
  assert.equal(Array.isArray(ownUser.savedProjects), true);
  assert.deepEqual(ownUser.savedProjects.map((p) => p.id), ["pub"]);

  auth = { sub: "owner" };
  const otherView = await getProfile(new Request("http://localhost/api/users/other"), params("other"));
  const otherUser = (await otherView.json()).user;
  assert.equal("savedProjects" in otherUser, true);
  assert.equal(otherUser.savedProjects, undefined);
});

test("project list and detail include savedByMe flag for authenticated user", async () => {
  auth = { sub: "other" };
  await saveProject(new Request("http://localhost"), params("pub"));

  const listed = (await (await listProjects(new Request("http://localhost/api/projects"))).json()).projects;
  assert.equal(listed.find((p) => p.id === "pub").savedByMe, true);

  const detail = (await (await getProject(new Request("http://localhost/api/projects/pub"), params("pub"))).json()).project;
  assert.equal(detail.savedByMe, true);

  await unsaveProject(new Request("http://localhost"), params("pub"));
  const listedAfter = (await (await listProjects(new Request("http://localhost/api/projects"))).json()).projects;
  assert.equal(listedAfter.find((p) => p.id === "pub").savedByMe, false);
});
