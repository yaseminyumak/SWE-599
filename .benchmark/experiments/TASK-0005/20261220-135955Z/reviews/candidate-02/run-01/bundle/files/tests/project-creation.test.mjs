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
const directory = await mkdtemp(join(tmpdir(), "elce-project-test-"));
let prisma;
let auth = null;
let createProject;
let listProjects;
let getProject;
let updateProject;
let deleteProject;
let projectId;

globalThis.projectTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.projectTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.projectTest.getAuthUser",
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
  globalThis.projectTest.prisma = prisma;
  ({ GET: listProjects, POST: createProject } = await import("../src/app/api/projects/route.ts"));
  ({ GET: getProject, PATCH: updateProject, DELETE: deleteProject } = await import("../src/app/api/projects/[id]/route.ts"));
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
const project = () => ({
  title: "Test project",
  description: "A handmade project",
  category: "ceramics-clay",
  mediaUrls: ["https://example.test/cover.jpg", "https://example.test/second.jpg"],
  materials: [{ name: "Clay", quantity: "2", unit: "kg" }],
  tools: [{ name: "Brush" }],
  steps: [
    { order: 2, title: "Finish", description: "Finish the piece", imageUrl: "" },
    { order: 1, title: "Shape", description: "Shape the piece", imageUrl: "https://example.test/step.jpg" },
  ],
  estimatedDuration: 90,
  difficulty: "medium",
});

test("publishing requires authentication and valid cover, material, and project details", async () => {
  auth = null;
  assert.equal((await createProject(request("POST", project()))).status, 401);
  auth = { sub: "owner" };
  const invalid = [
    { mediaUrls: [] },
    { mediaUrls: ["not-a-url"] },
    { materials: [] },
    { materials: [{ name: "Clay", quantity: "  " }] },
    { materials: [{ name: " ", quantity: "1" }] },
    { estimatedDuration: 0 },
    { estimatedDuration: 1.5 },
    { difficulty: "unknown" },
    { status: "ARCHIVED" },
    { steps: [{ order: 1, description: "One" }, { order: 1, description: "Two" }] },
  ];
  for (const changes of invalid) {
    const response = await createProject(request("POST", { ...project(), ...changes }));
    assert.equal(response.status, 400, JSON.stringify(changes));
  }
  assert.equal(await prisma.craftProject.count(), 0);
});

test("published project persists optional details and ordered images and steps", async () => {
  auth = { sub: "owner" };
  const response = await createProject(request("POST", project()));
  assert.equal(response.status, 201);
  const created = (await response.json()).project;
  projectId = created.id;
  assert.equal(created.status, "PUBLISHED");
  assert.equal(created.author.id, "owner");
  assert.deepEqual(JSON.parse(created.mediaUrls), project().mediaUrls);
  assert.deepEqual(created.materials.map(({ name, quantity, unit }) => ({ name, quantity, unit })), project().materials);
  assert.equal(created.tools[0].name, "Brush");
  assert.deepEqual(created.steps.map(({ order, title }) => ({ order, title })), [
    { order: 1, title: "Shape" }, { order: 2, title: "Finish" },
  ]);
  assert.equal(created.estimatedDuration, 90);
  assert.equal(created.difficulty, "medium");
  const fetched = (await (await getProject(new Request("http://localhost/api/projects"), params(projectId))).json()).project;
  assert.equal(fetched.steps[0].imageUrl, "https://example.test/step.jpg");
  assert.equal(fetched.materials[0].unit, "kg");
});

test("publishing permits optional fields to be omitted", async () => {
  auth = { sub: "owner" };
  const response = await createProject(request("POST", {
    title: "Simple project",
    description: "A simple project",
    category: "pottery",
    mediaUrls: ["https://example.test/cover.jpg"],
    materials: [{ name: "Clay", quantity: "1" }],
  }));
  assert.equal(response.status, 201);
  const saved = (await response.json()).project;
  assert.equal(saved.estimatedDuration, null);
  assert.equal(saved.difficulty, null);
  assert.equal(saved.materials[0].unit, null);
  assert.deepEqual(saved.tools, []);
  assert.deepEqual(saved.steps, []);
});

test("editing preserves validation and optional fields without losing existing data", async () => {
  auth = null;
  assert.equal((await updateProject(request("PATCH", project()), params(projectId))).status, 401);
  auth = { sub: "visitor" };
  assert.equal((await updateProject(request("PATCH", project()), params(projectId))).status, 403);
  auth = { sub: "owner" };
  assert.equal((await updateProject(request("PATCH", project()), params("missing"))).status, 404);
  const invalid = await updateProject(request("PATCH", { ...project(), mediaUrls: [] }), params(projectId));
  assert.equal(invalid.status, 400);
  const unchanged = await prisma.craftProject.findUnique({ where: { id: projectId }, include: { materials: true, steps: true } });
  assert.equal(unchanged.materials[0].unit, "kg");
  assert.equal(unchanged.steps.length, 2);

  const updated = await updateProject(request("PATCH", {
    ...project(),
    title: "Updated project",
    estimatedDuration: 45,
    difficulty: "easy",
    materials: [{ name: "Thread", quantity: "3", unit: "" }],
    steps: [{ order: 1, title: "Start", description: "Begin here", imageUrl: "" }],
  }), params(projectId));
  assert.equal(updated.status, 200);
  const saved = (await updated.json()).project;
  assert.equal(saved.title, "Updated project");
  assert.equal(saved.estimatedDuration, 45);
  assert.equal(saved.difficulty, "easy");
  assert.equal(saved.materials[0].unit, null);
  assert.equal(saved.steps[0].title, "Start");
});

test("editing rolls back if ownership changes during the transaction", async () => {
  auth = { sub: "owner" };
  await prisma.$executeRaw`CREATE TRIGGER change_test_owner AFTER DELETE ON Material BEGIN UPDATE CraftProject SET authorId = 'visitor' WHERE id = OLD.projectId; END`;
  try {
    const response = await updateProject(request("PATCH", { ...project(), title: "Not saved" }), params(projectId));
    assert.equal(response.status, 409);
  } finally {
    await prisma.$executeRaw`DROP TRIGGER change_test_owner`;
  }
  const saved = await prisma.craftProject.findUnique({ where: { id: projectId }, include: { materials: true, steps: true } });
  assert.equal(saved.authorId, "owner");
  assert.equal(saved.title, "Updated project");
  assert.equal(saved.materials[0].name, "Thread");
  assert.equal(saved.steps[0].title, "Start");
});

test("failed nested updates roll back the original project and its children", async (t) => {
  auth = { sub: "owner" };
  const logged = t.mock.method(console, "error", () => {});
  await prisma.$executeRaw`CREATE TRIGGER reject_test_material BEFORE INSERT ON Material BEGIN SELECT RAISE(ABORT, 'test failure'); END`;
  try {
    const response = await updateProject(request("PATCH", {
      ...project(),
      title: "Must not persist",
    }), params(projectId));
    assert.equal(response.status, 500);
    assert.equal(logged.mock.callCount(), 1);
  } finally {
    await prisma.$executeRaw`DROP TRIGGER reject_test_material`;
  }
  const saved = await prisma.craftProject.findUnique({ where: { id: projectId }, include: { materials: true, steps: true } });
  assert.equal(saved.title, "Updated project");
  assert.equal(saved.materials[0].name, "Thread");
  assert.equal(saved.steps[0].title, "Start");
});

test("only the owner can delete a project and its related records", async () => {
  await prisma.like.create({ data: { userId: "visitor", projectId } });
  await prisma.comment.create({ data: { userId: "visitor", projectId, content: "Comment" } });
  await prisma.savedProject.create({ data: { userId: "visitor", projectId } });
  const deleteRequest = () => new Request("http://localhost/api/projects", { method: "DELETE" });

  auth = null;
  assert.equal((await deleteProject(deleteRequest(), params(projectId))).status, 401);
  auth = { sub: "visitor" };
  assert.equal((await deleteProject(deleteRequest(), params(projectId))).status, 403);
  assert.equal(await prisma.craftProject.count({ where: { id: projectId } }), 1);
  auth = { sub: "owner" };
  assert.equal((await deleteProject(deleteRequest(), params("missing"))).status, 404);
  const response = await deleteProject(deleteRequest(), params(projectId));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal((await deleteProject(deleteRequest(), params(projectId))).status, 404);
  assert.equal(await prisma.craftProject.count({ where: { id: projectId } }), 0);
  assert.equal(await prisma.material.count({ where: { projectId } }), 0);
  assert.equal(await prisma.tool.count({ where: { projectId } }), 0);
  assert.equal(await prisma.step.count({ where: { projectId } }), 0);
  assert.equal(await prisma.like.count({ where: { projectId } }), 0);
  assert.equal(await prisma.comment.count({ where: { projectId } }), 0);
  assert.equal(await prisma.savedProject.count({ where: { projectId } }), 0);
  assert.equal(await prisma.craftProject.count(), 1);
});

test("discovery searches material names and excludes drafts with or without filters", async () => {
  await prisma.craftProject.create({
    data: {
      id: "discovery-published",
      title: "Discovery title",
      description: "A distinct description",
      category: "yarn-knitting",
      authorId: "owner",
      materials: { create: [{ name: "Special thread", quantity: "1" }] },
    },
  });
  await prisma.craftProject.create({
    data: {
      id: "discovery-draft",
      title: "Discovery draft",
      description: "A distinct description",
      category: "yarn-knitting",
      authorId: "owner",
      status: "DRAFT",
      materials: { create: [{ name: "Special thread", quantity: "1" }] },
    },
  });
  const list = async (query = "") =>
    (await (await listProjects(new Request(`http://localhost/api/projects${query}`))).json()).projects;

  for (const session of [null, { sub: "owner" }]) {
    auth = session;
    assert.ok(!(await list()).some((item) => item.id === "discovery-draft"));
    for (const query of [
      "?q=Discovery",
      "?q=distinct",
      "?q=Special",
      "?q=Special&category=yarn-knitting&authorId=owner",
    ]) {
      assert.deepEqual((await list(query)).map((item) => item.id), ["discovery-published"]);
    }
    assert.deepEqual(await list("?q=Special&category=ceramics-clay"), []);
    assert.deepEqual(await list("?q=Special&authorId=visitor"), []);
  }
});
