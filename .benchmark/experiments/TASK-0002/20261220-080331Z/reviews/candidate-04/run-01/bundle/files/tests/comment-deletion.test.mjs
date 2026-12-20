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
const directory = await mkdtemp(join(tmpdir(), "elce-comment-test-"));
let prisma;
let auth = null;
let deleteComment;

globalThis.commentTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.commentTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.commentTest.getAuthUser",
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
  globalThis.commentTest.prisma = prisma;
  ({ DELETE: deleteComment } = await import("../src/app/api/projects/[id]/comments/[commentId]/route.ts"));
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "other", name: "Other", email: "other@example.test", password: "hash" },
  ] });
  await prisma.craftProject.createMany({ data: [
    { id: "project", title: "Project", description: "Test", category: "test", authorId: "other" },
    { id: "another", title: "Another", description: "Test", category: "test", authorId: "other" },
  ] });
  await prisma.comment.createMany({ data: [
    { id: "mine", projectId: "project", userId: "owner", content: "Mine" },
    { id: "theirs", projectId: "project", userId: "other", content: "Theirs" },
    { id: "elsewhere", projectId: "another", userId: "owner", content: "Elsewhere" },
  ] });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const remove = (id, commentId) => deleteComment(
  new Request("http://localhost", { method: "DELETE" }),
  { params: Promise.resolve({ id, commentId }) },
);

test("only the comment owner can delete it in its own project", async () => {
  const before = await prisma.comment.findMany({ orderBy: { id: "asc" } });
  auth = null;
  assert.equal((await remove("project", "mine")).status, 401);
  auth = { sub: "other" }; // Even the project author is not a comment moderator.
  assert.equal((await remove("project", "mine")).status, 403);
  auth = { sub: "owner" };
  assert.equal((await remove("project", "elsewhere")).status, 404);
  assert.equal((await remove("project", "missing")).status, 404);
  assert.deepEqual(await prisma.comment.findMany({ orderBy: { id: "asc" } }), before);

  const response = await remove("project", "mine");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(await prisma.comment.findMany({ orderBy: { id: "asc" } }), before.filter((c) => c.id !== "mine"));
  assert.equal((await remove("project", "mine")).status, 404);
});
