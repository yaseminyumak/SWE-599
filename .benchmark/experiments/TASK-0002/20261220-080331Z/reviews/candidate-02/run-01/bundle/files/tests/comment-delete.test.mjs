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
const directory = await mkdtemp(join(tmpdir(), "elce-comment-delete-test-"));
let prisma;
let auth = null;
let deleteComment;

globalThis.commentDeleteTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.commentDeleteTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.commentDeleteTest.getAuthUser",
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
  globalThis.commentDeleteTest.prisma = prisma;
  ({ DELETE: deleteComment } = await import("../src/app/api/projects/[id]/comments/[commentId]/route.ts"));
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "other", name: "Other", email: "other@example.test", password: "hash" },
  ] });
  await prisma.craftProject.create({
    data: { id: "p1", title: "P", description: "D", category: "other", authorId: "owner" },
  });
  await prisma.comment.createMany({ data: [
    { id: "c-owner", content: "mine", userId: "owner", projectId: "p1" },
    { id: "c-other", content: "theirs", userId: "other", projectId: "p1" },
  ] });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id, commentId) => ({ params: Promise.resolve({ id, commentId }) });

test("unauthenticated comment deletion is rejected with 401", async () => {
  auth = null;
  const res = await deleteComment(new Request("http://test"), params("p1", "c-owner"));
  assert.equal(res.status, 401);
  assert.ok(await prisma.comment.findUnique({ where: { id: "c-owner" } }));
});

test("non-owner comment deletion is rejected with 403", async () => {
  auth = { sub: "other" };
  const res = await deleteComment(new Request("http://test"), params("p1", "c-owner"));
  assert.equal(res.status, 403);
  assert.ok(await prisma.comment.findUnique({ where: { id: "c-owner" } }));
});

test("comment not belonging to the project returns 404", async () => {
  auth = { sub: "owner" };
  const res = await deleteComment(new Request("http://test"), params("other-project", "c-owner"));
  assert.equal(res.status, 404);
});

test("owner deletes own comment while other comments remain", async () => {
  auth = { sub: "owner" };
  const res = await deleteComment(new Request("http://test"), params("p1", "c-owner"));
  assert.equal(res.status, 200);
  assert.equal(await prisma.comment.findUnique({ where: { id: "c-owner" } }), null);
  const remaining = await prisma.comment.findMany({ where: { projectId: "p1" } });
  assert.deepEqual(remaining.map((c) => [c.id, c.content]), [["c-other", "theirs"]]);
});

test("project detail UI shows delete control only for own comments and updates list and count", async () => {
  const source = await readFile(join(root, "src/app/projects/[id]/page.tsx"), "utf8");
  assert.match(source, /\{user\?\.id === c\.user\.id && \(\s*<Button[^>]*onClick=\{\(\) => deleteComment\(c\.id\)\}/);
  assert.match(source, /fetch\(`\/api\/projects\/\$\{id\}\/comments\/\$\{commentId\}`, \{ method: "DELETE" \}\)/);
  assert.match(source, /comments: prev\.comments\.filter\(\(c\) => c\.id !== commentId\)/);
  assert.match(source, /Yorumlar \(\{project\.comments\.length\}\)/);
});
