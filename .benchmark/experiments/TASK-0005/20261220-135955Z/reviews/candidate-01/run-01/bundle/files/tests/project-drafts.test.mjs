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
const directory = await mkdtemp(join(tmpdir(), "elce-draft-test-"));
let prisma;
let auth = null;
let routes;

globalThis.draftTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.draftTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.draftTest.getAuthUser",
      "@/lib/validators": new URL("../src/lib/validators.ts", import.meta.url).href,
      "@/lib/uploads": new URL("../src/lib/uploads.ts", import.meta.url).href,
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
  globalThis.draftTest.prisma = prisma;
  const collection = await import("../src/app/api/projects/route.ts");
  const item = await import("../src/app/api/projects/[id]/route.ts");
  const profile = await import("../src/app/api/users/[id]/route.ts");
  routes = { list: collection.GET, create: collection.POST, get: item.GET, patch: item.PATCH, profile: profile.GET };
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "other", name: "Other", email: "other@example.test", password: "hash" },
  ] });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });
const request = (method, body) => new Request("http://localhost/api/projects", {
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const draftBody = () => ({
  status: "DRAFT",
  title: "Draft project",
  description: "A project still in progress",
  category: "pottery",
  tools: [{ name: "Brush" }],
  steps: [{ order: 1, description: "First step" }],
});
const full = { mediaUrls: ["https://example.test/cover.jpg"], materials: [{ name: "Clay", quantity: "1" }] };
const patch = (id, body) => routes.patch(request("PATCH", body), params(id));
const ids = async (response) => (await response.json()).projects.map((p) => p.id);
const profileIds = async (id) =>
  (await (await routes.profile(new Request("http://localhost"), params(id))).json()).user.projects.map((p) => p.id);
const stored = (id) => prisma.craftProject.findUnique({ where: { id }, include: { materials: true, tools: true, steps: true } });

async function createDraft() {
  auth = { sub: "owner" };
  const response = await routes.create(request("POST", draftBody()));
  assert.equal(response.status, 201);
  return (await response.json()).project;
}

test("owner creates and edits a draft without publication fields and keeps content", async () => {
  const created = await createDraft();
  assert.equal(created.status, "DRAFT");
  assert.deepEqual(created.materials, []);
  const edited = await patch(created.id, { ...draftBody(), title: "Renamed draft" });
  assert.equal(edited.status, 200);
  const row = await stored(created.id);
  assert.equal(row.status, "DRAFT");
  assert.equal(row.title, "Renamed draft");
  assert.equal(row.tools[0].name, "Brush");
  assert.equal(row.steps[0].description, "First step");
  auth = { sub: "owner" };
  assert.equal((await routes.create(request("POST", { ...draftBody(), title: "x" }))).status, 400);
});

test("publishing an invalid draft returns 400 and leaves it unchanged; valid draft publishes", async () => {
  const { id } = await createDraft();
  const before = await stored(id);
  for (const body of [{ status: "PUBLISHED" }, { ...draftBody(), status: "PUBLISHED" }]) {
    const response = await patch(id, body);
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  }
  assert.deepEqual(await stored(id), before);

  assert.equal((await patch(id, { ...draftBody(), ...full, status: "PUBLISHED" })).status, 200);
  const row = await stored(id);
  assert.equal(row.status, "PUBLISHED");
  assert.equal(row.materials.length, 1);

  const second = await createDraft();
  await patch(second.id, { ...draftBody(), ...full });
  assert.equal((await patch(second.id, { status: "PUBLISHED" })).status, 200);
  assert.equal((await stored(second.id)).status, "PUBLISHED");
});

test("only the owner can change a project; failures do not mutate it", async () => {
  const { id } = await createDraft();
  await patch(id, { ...draftBody(), ...full });
  const before = await stored(id);
  auth = null;
  assert.equal((await patch(id, { status: "PUBLISHED" })).status, 401);
  assert.equal((await patch(id, { ...draftBody(), title: "Hijack" })).status, 401);
  assert.equal((await routes.create(request("POST", draftBody()))).status, 401);
  auth = { sub: "other" };
  assert.equal((await patch(id, { status: "PUBLISHED" })).status, 403);
  assert.equal((await patch(id, { status: "DRAFT" })).status, 403);
  auth = { sub: "owner" };
  assert.equal((await patch(id, { status: "ARCHIVED" })).status, 400);
  assert.equal((await patch(id, { ...draftBody(), status: "BOGUS" })).status, 400);
  assert.deepEqual(await stored(id), before);
});

test("drafts are hidden from discovery, public profiles and detail but visible to the owner", async () => {
  const { id } = await createDraft();
  for (const session of [null, { sub: "other" }]) {
    auth = session;
    assert.ok(!(await ids(await routes.list(new Request("http://localhost/api/projects")))).includes(id));
    assert.ok(!(await profileIds("owner")).includes(id));
    assert.equal((await routes.get(new Request("http://localhost"), params(id))).status, 404);
  }
  auth = { sub: "owner" };
  assert.ok((await profileIds("owner")).includes(id));
  assert.equal((await routes.get(new Request("http://localhost"), params(id))).status, 200);
  assert.ok(!(await ids(await routes.list(new Request("http://localhost/api/projects")))).includes(id));
});

test("unpublishing keeps content, hides the project and is consistent after reload", async () => {
  auth = { sub: "owner" };
  const created = await routes.create(request("POST", { ...draftBody(), ...full, status: "PUBLISHED" }));
  const { id } = (await created.json()).project;
  auth = null;
  assert.ok((await ids(await routes.list(new Request("http://localhost/api/projects")))).includes(id));
  assert.ok((await profileIds("owner")).includes(id));
  assert.equal((await routes.get(new Request("http://localhost"), params(id))).status, 200);

  auth = { sub: "owner" };
  const response = await patch(id, { status: "DRAFT" });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).project.status, "DRAFT");
  const row = await stored(id);
  assert.equal(row.status, "DRAFT");
  assert.equal(row.materials.length, 1);
  auth = null;
  assert.ok(!(await ids(await routes.list(new Request("http://localhost/api/projects")))).includes(id));
  assert.ok(!(await profileIds("owner")).includes(id));
  assert.equal((await routes.get(new Request("http://localhost"), params(id))).status, 404);
});
