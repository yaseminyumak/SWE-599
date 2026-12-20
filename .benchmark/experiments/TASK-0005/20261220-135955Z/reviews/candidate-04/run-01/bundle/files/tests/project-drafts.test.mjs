import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const directory = await mkdtemp(join(tmpdir(), "elce-drafts-test-"));
let prisma, auth = null, create, list, detail, update, profile, comments, like;
let id;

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
    cwd: root, env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);
  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.draftTest.prisma = prisma;
  ({ POST: create, GET: list } = await import("../src/app/api/projects/route.ts"));
  ({ GET: detail, PATCH: update } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: profile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ GET: comments } = await import("../src/app/api/projects/[id]/comments/route.ts"));
  ({ POST: like } = await import("../src/app/api/projects/[id]/like/route.ts"));
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "visitor", name: "Visitor", email: "visitor@example.test", password: "hash" },
  ] });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });
const request = (method = "GET", body) => new Request("http://localhost/api/projects", {
  method, ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
});
const draft = {
  title: "A draft project", description: "An unfinished project", category: "pottery", status: "DRAFT",
  tools: [{ name: "Brush" }], steps: [{ order: 1, title: "First", description: "Start here", imageUrl: "" }],
  estimatedDuration: 45, difficulty: "easy",
};
const snapshot = () => prisma.craftProject.findUnique({
  where: { id }, include: { materials: true, tools: true, steps: true },
});
const projectIds = async () => (await (await list(request())).json()).projects.map((p) => p.id);
const profileIds = async () => (await (await profile(request(), params("owner"))).json()).user.projects.map((p) => p.id);

test("owner creates and edits a draft without publication-only fields or content loss", async () => {
  auth = null;
  assert.equal((await create(request("POST", draft))).status, 401);
  auth = { sub: "owner" };
  const response = await create(request("POST", draft));
  assert.equal(response.status, 201);
  const created = (await response.json()).project;
  id = created.id;
  assert.equal(created.status, "DRAFT");
  assert.deepEqual(JSON.parse(created.mediaUrls), []);
  assert.deepEqual(created.materials, []);
  const edit = await update(request("PATCH", { title: "Updated draft" }), params(id));
  assert.equal(edit.status, 200);
  const saved = (await edit.json()).project;
  assert.equal(saved.title, "Updated draft");
  assert.equal(saved.description, draft.description);
  assert.equal(saved.tools[0].name, "Brush");
  assert.equal(saved.steps[0].title, "First");
  assert.equal(saved.estimatedDuration, 45);
  assert.equal(saved.difficulty, "easy");
});

test("draft privacy and owner access apply to detail, profile, discovery and comments", async () => {
  await prisma.comment.create({ data: { projectId: id, userId: "owner", content: "Private comment" } });
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    assert.equal((await detail(request(), params(id))).status, 404);
    assert.equal((await comments(request(), params(id))).status, 404);
    assert.ok(!(await profileIds()).includes(id));
    assert.ok(!(await projectIds()).includes(id));
  }
  auth = { sub: "visitor" };
  assert.equal((await like(request("POST"), params(id))).status, 404);
  auth = { sub: "owner" };
  const response = await detail(request(), params(id));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.ok((await profileIds()).includes(id));
  assert.ok(!(await projectIds()).includes(id));
  assert.equal((await comments(request(), params(id))).status, 200);
});

test("authorization, validation and invalid transitions never partially update drafts", async () => {
  const before = await snapshot();
  for (const [session, status] of [[null, 401], [{ sub: "visitor" }, 403]]) {
    auth = session;
    for (const body of [{ title: "Intrusion" }, { status: "PUBLISHED" }, { status: "DRAFT" }]) {
      assert.equal((await update(request("PATCH", body), params(id))).status, status);
    }
  }
  auth = { sub: "owner" };
  const invalid = await update(request("PATCH", { status: "PUBLISHED", title: "Must not persist" }), params(id));
  assert.equal(invalid.status, 400);
  const errors = (await invalid.json()).error;
  assert.ok(errors.mediaUrls);
  assert.ok(errors.materials);
  assert.equal((await update(request("PATCH", { status: "DRAFT" }), params(id))).status, 409);
  assert.equal((await update(request("PATCH", { status: "INVALID", title: "Must not persist" }), params(id))).status, 400);
  assert.deepEqual(await snapshot(), before);
});

test("publish and unpublish are persisted and reflected on each listing reload", async () => {
  auth = { sub: "owner" };
  const saved = await update(request("PATCH", {
    status: "DRAFT", mediaUrls: ["https://example.test/cover.jpg"],
    materials: [{ name: "Clay", quantity: "1", unit: "kg" }],
  }), params(id));
  assert.equal(saved.status, 200);
  assert.equal((await snapshot()).status, "DRAFT");
  const response = await update(request("PATCH", { status: "PUBLISHED" }), params(id));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).project.status, "PUBLISHED");
  const published = await snapshot();
  assert.equal(published.tools[0].name, "Brush");
  assert.equal(published.steps[0].description, "Start here");
  assert.equal((await update(request("PATCH", { status: "PUBLISHED" }), params(id))).status, 409);
  auth = null;
  assert.equal((await detail(request(), params(id))).status, 200);
  assert.ok((await profileIds()).includes(id));
  assert.ok((await projectIds()).includes(id));
  assert.equal((await update(request("PATCH", { status: "DRAFT" }), params(id))).status, 401);
  auth = { sub: "visitor" };
  assert.equal((await update(request("PATCH", { status: "DRAFT" }), params(id))).status, 403);
  assert.deepEqual(await snapshot(), published);
  auth = { sub: "owner" };
  const unpublished = await update(request("PATCH", { status: "DRAFT" }), params(id));
  assert.equal(unpublished.status, 200);
  assert.equal((await unpublished.json()).project.status, "DRAFT");
  const after = await snapshot();
  assert.deepEqual({ ...after, status: published.status, updatedAt: published.updatedAt }, published);
  assert.ok((await profileIds()).includes(id));
  assert.ok(!(await projectIds()).includes(id));
  auth = { sub: "visitor" };
  assert.equal((await detail(request(), params(id))).status, 404);
  assert.ok(!(await profileIds()).includes(id));
  assert.ok(!(await projectIds()).includes(id));
});

test("Turkish form actions and visibility warning are keyboard-accessible native controls", async () => {
  const form = await readFile(join(root, "src/components/project/ProjectForm.tsx"), "utf8");
  const page = await readFile(join(root, "src/app/projects/[id]/page.tsx"), "utf8");
  const profilePage = await readFile(join(root, "src/app/profile/[id]/page.tsx"), "utf8");
  assert.match(form, /type="submit" name="status" value="DRAFT"/);
  assert.match(form, /Taslak olarak kaydet/);
  assert.match(form, /type="submit" name="status" value="PUBLISHED"/);
  assert.match(form, /Yayınla/);
  assert.match(form, /confirm\("Projen yayınlandığında herkes tarafından görülebilecek/);
  assert.match(page, /confirm\("Proje yayından kaldırılacak/);
  assert.match(page, /Yayından kaldır/);
  assert.match(page, /role="status"/);
  assert.match(form, /role="alert"/);
  assert.match(profilePage, /profile-drafts-heading/);
});
