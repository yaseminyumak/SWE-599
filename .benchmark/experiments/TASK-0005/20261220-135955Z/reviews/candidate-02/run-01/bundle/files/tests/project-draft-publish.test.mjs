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
const directory = await mkdtemp(join(tmpdir(), "elce-draft-test-"));
let prisma;
let auth = null;
let createProject;
let listProjects;
let getProject;
let updateProject;
let getProfile;
let likeProject;
let commentProject;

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
  ({ GET: listProjects, POST: createProject } = await import("../src/app/api/projects/route.ts"));
  ({ GET: getProject, PATCH: updateProject } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: getProfile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ POST: likeProject } = await import("../src/app/api/projects/[id]/like/route.ts"));
  ({ POST: commentProject } = await import("../src/app/api/projects/[id]/comments/route.ts"));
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
const request = (method, body) => new Request("http://localhost/api/projects", {
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const draft = () => ({
  title: "Draft project",
  description: "An unfinished handmade project",
  category: "pottery",
  tools: [{ name: "Brush" }],
  steps: [{ order: 1, title: "Shape", description: "Shape the piece" }],
  estimatedDuration: 30,
  difficulty: "easy",
  status: "DRAFT",
});
const publishable = () => ({
  ...draft(),
  mediaUrls: ["https://example.test/cover.jpg"],
  materials: [{ name: "Clay", quantity: "1", unit: "kg" }],
  status: "PUBLISHED",
});
const withoutStatus = () => {
  const body = draft();
  delete body.status;
  return body;
};
const snapshot = async (id) => {
  const p = await prisma.craftProject.findUnique({
    where: { id },
    include: { materials: true, tools: true, steps: true },
  });
  return { ...p, updatedAt: undefined };
};
const listIds = async () =>
  (await (await listProjects(new Request("http://localhost/api/projects"))).json()).projects.map((p) => p.id);
const profileIds = async (userId) =>
  (await (await getProfile(new Request(`http://localhost/api/users/${userId}`), params(userId))).json()).user.projects.map((p) => p.id);

let draftId;

test("authenticated user creates a draft without publication-only fields", async () => {
  auth = null;
  assert.equal((await createProject(request("POST", draft()))).status, 401);
  auth = { sub: "owner" };
  assert.equal((await createProject(request("POST", { ...draft(), status: "ARCHIVED" }))).status, 400);
  const response = await createProject(request("POST", draft()));
  assert.equal(response.status, 201);
  const created = (await response.json()).project;
  draftId = created.id;
  assert.equal(created.status, "DRAFT");
  assert.equal(created.mediaUrls, "[]");
  assert.equal(created.materials.length, 0);
  assert.equal(created.tools[0].name, "Brush");
  assert.equal(created.steps[0].description, "Shape the piece");
});

test("owner edits a draft without losing content and it stays a draft", async () => {
  auth = { sub: "owner" };
  const response = await updateProject(request("PATCH", { ...draft(), title: "Draft renamed" }), params(draftId));
  assert.equal(response.status, 200);
  const updated = (await response.json()).project;
  assert.equal(updated.status, "DRAFT");
  assert.equal(updated.title, "Draft renamed");
  assert.equal(updated.tools[0].name, "Brush");
  assert.equal(updated.steps[0].title, "Shape");
  assert.equal(updated.estimatedDuration, 30);
  assert.equal(updated.difficulty, "easy");
  // Omitting status keeps the current draft status.
  const kept = await updateProject(request("PATCH", { ...withoutStatus(), title: "Draft renamed" }), params(draftId));
  assert.equal((await kept.json()).project.status, "DRAFT");
});

test("drafts are hidden from discovery, other profiles, and public detail but visible to owner", async () => {
  for (const session of [null, { sub: "visitor" }, { sub: "owner" }]) {
    auth = session;
    assert.ok(!(await listIds()).includes(draftId));
  }
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    assert.equal((await getProject(new Request("http://localhost"), params(draftId))).status, 404);
    assert.ok(!(await profileIds("owner")).includes(draftId));
    assert.equal((await likeProject(new Request("http://localhost"), params(draftId))).status, session ? 404 : 401);
    assert.equal((await commentProject(request("POST", { content: "Hi" }), params(draftId))).status, session ? 404 : 401);
  }
  auth = { sub: "owner" };
  const own = await getProject(new Request("http://localhost"), params(draftId));
  assert.equal(own.status, 200);
  assert.equal((await own.json()).project.status, "DRAFT");
  assert.ok((await profileIds("owner")).includes(draftId));
});

test("invalid publication returns 400 and leaves the persisted draft unchanged", async () => {
  auth = { sub: "owner" };
  const before = await snapshot(draftId);
  const response = await updateProject(
    request("PATCH", { ...draft(), title: "Should not persist", status: "PUBLISHED" }),
    params(draftId),
  );
  assert.equal(response.status, 400);
  const { error } = await response.json();
  assert.ok(error.mediaUrls);
  assert.ok(error.materials);
  assert.deepEqual(await snapshot(draftId), before);
  assert.equal((await updateProject(request("PATCH", { ...draft(), status: "ARCHIVED" }), params(draftId))).status, 400);
  assert.deepEqual(await snapshot(draftId), before);
});

test("only the owner can save, publish, or unpublish; rejected requests do not mutate", async () => {
  const before = await snapshot(draftId);
  for (const [session, expected] of [[null, 401], [{ sub: "visitor" }, 403]]) {
    auth = session;
    for (const body of [draft(), publishable(), { ...publishable(), status: "DRAFT" }]) {
      assert.equal((await updateProject(request("PATCH", body), params(draftId))).status, expected);
    }
  }
  assert.deepEqual(await snapshot(draftId), before);
});

test("valid draft can be published and appears in discovery and public profile", async () => {
  auth = { sub: "owner" };
  const response = await updateProject(request("PATCH", publishable()), params(draftId));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).project.status, "PUBLISHED");
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    assert.ok((await listIds()).includes(draftId));
    assert.ok((await profileIds("owner")).includes(draftId));
    assert.equal((await getProject(new Request("http://localhost"), params(draftId))).status, 200);
  }
});

test("published project edits still require publication fields", async () => {
  auth = { sub: "owner" };
  const before = await snapshot(draftId);
  assert.equal((await updateProject(request("PATCH", withoutStatus()), params(draftId))).status, 400);
  assert.deepEqual(await snapshot(draftId), before);
});

test("owner unpublishes a project; state and listings stay consistent after reload", async () => {
  auth = { sub: "visitor" };
  assert.equal((await updateProject(request("PATCH", { ...publishable(), status: "DRAFT" }), params(draftId))).status, 403);
  assert.equal((await prisma.craftProject.findUnique({ where: { id: draftId } })).status, "PUBLISHED");
  auth = { sub: "owner" };
  const response = await updateProject(request("PATCH", { ...publishable(), status: "DRAFT" }), params(draftId));
  assert.equal(response.status, 200);
  const updated = (await response.json()).project;
  assert.equal(updated.status, "DRAFT");
  assert.equal(updated.materials[0].name, "Clay");
  assert.equal((await prisma.craftProject.findUnique({ where: { id: draftId } })).status, "DRAFT");
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    assert.ok(!(await listIds()).includes(draftId));
    assert.ok(!(await profileIds("owner")).includes(draftId));
    assert.equal((await getProject(new Request("http://localhost"), params(draftId))).status, 404);
  }
  auth = { sub: "owner" };
  assert.ok((await profileIds("owner")).includes(draftId));
});

test("project form exposes Turkish draft/publish/unpublish actions with confirmation", async () => {
  const source = await readFile(new URL("../src/components/project/ProjectForm.tsx", import.meta.url), "utf8");
  for (const label of ["Taslak olarak kaydet", "Yayınla", "Yayından kaldır"]) {
    assert.ok(source.includes(`label: "${label}"`), label);
  }
  assert.match(source, /variant: "danger", confirmMessage: UNPUBLISH_CONFIRM/);
  assert.match(source, /confirmMessage: PUBLISH_CONFIRM/);
  assert.match(source, /window\.confirm\(action\.confirmMessage\)/);
  assert.match(source, /type="submit" variant=\{action\.variant\} data-status=\{action\.status\} disabled=\{loading\}/);
  assert.match(source, /role="status"/);
  assert.match(source, /role="alert"/);
});
