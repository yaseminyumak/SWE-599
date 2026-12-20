import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

const comments = new Map();
globalThis.commentTest = {
  auth: null,
  getAuthUser: async () => globalThis.commentTest.auth,
  prisma: {
    comment: {
      findUnique: async ({ where }) => comments.get(where.id) ?? null,
      delete: async ({ where }) => { comments.delete(where.id); },
    },
  },
};
const mocks = {
  "next/server": "next/server.js",
  "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.commentTest.getAuthUser",
  "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.commentTest.prisma",
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
});
const { DELETE } = await import("../src/app/api/projects/[id]/comments/[commentId]/route.ts");

const call = (commentId, projectId = "p1") =>
  DELETE({}, { params: Promise.resolve({ id: projectId, commentId }) });

function seed() {
  comments.clear();
  comments.set("c1", { id: "c1", projectId: "p1", userId: "u1" });
  comments.set("c2", { id: "c2", projectId: "p1", userId: "u2" });
}

test("unauthenticated delete is rejected with 401", async () => {
  seed();
  globalThis.commentTest.auth = null;
  assert.equal((await call("c1")).status, 401);
  assert.ok(comments.has("c1"));
});

test("non-owner delete is rejected with 403", async () => {
  seed();
  globalThis.commentTest.auth = { sub: "u1" };
  assert.equal((await call("c2")).status, 403);
  assert.ok(comments.has("c2"));
});

test("owner deletes own comment and others remain", async () => {
  seed();
  globalThis.commentTest.auth = { sub: "u1" };
  assert.equal((await call("c1")).status, 200);
  assert.ok(!comments.has("c1"));
  assert.ok(comments.has("c2"));
});

test("comment from a different project is not found", async () => {
  seed();
  globalThis.commentTest.auth = { sub: "u1" };
  assert.equal((await call("c1", "other")).status, 404);
});

test("detail page shows delete control only for own comments and updates list and count", async () => {
  const source = await readFile(new URL("../src/app/projects/[id]/page.tsx", import.meta.url), "utf8");
  assert.match(source, /\{user\?\.id === c\.user\.id && \(\s*<Button[^>]*onClick=\{\(\) => deleteComment\(c\.id\)\}/);
  assert.match(source, /method: "DELETE"/);
  assert.match(source, /comments: p\.comments\.filter\(\(c\) => c\.id !== commentId\)/);
  assert.match(source, /Yorumlar \(\{project\.comments\.length\}\)/);
});
