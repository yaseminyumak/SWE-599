import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const directory = await mkdtemp(join(tmpdir(), "elce-comment-delete-test-"));

let prisma;
let auth = null;
let deleteComment;
let createComment;
let getProject;
let projectId;
let otherProjectId;
let ownerCommentId;
let otherUserCommentId;

globalThis.commentDeleteTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.commentDeleteTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.commentDeleteTest.getAuthUser",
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
  globalThis.commentDeleteTest.prisma = prisma;

  ({ DELETE: deleteComment } = await import("../src/app/api/projects/[id]/comments/[commentId]/route.ts"));
  ({ POST: createComment } = await import("../src/app/api/projects/[id]/comments/route.ts"));
  ({ GET: getProject } = await import("../src/app/api/projects/[id]/route.ts"));

  await prisma.user.createMany({
    data: [
      { id: "project-author", name: "Project Author", email: "author@example.test", password: "hash" },
      { id: "commenter-1", name: "Commenter One", email: "c1@example.test", password: "hash" },
      { id: "commenter-2", name: "Commenter Two", email: "c2@example.test", password: "hash" },
    ],
  });

  const project = await prisma.craftProject.create({
    data: {
      title: "Ceramic Bowl",
      description: "Handmade ceramic bowl",
      category: "ceramics-clay",
      authorId: "project-author",
      status: "PUBLISHED",
    },
  });
  projectId = project.id;

  const otherProject = await prisma.craftProject.create({
    data: {
      title: "Wooden Spoon",
      description: "Carved spoon",
      category: "woodworking",
      authorId: "project-author",
      status: "PUBLISHED",
    },
  });
  otherProjectId = otherProject.id;

  auth = { sub: "commenter-1" };
  const c1Res = await createComment(
    new Request(`http://localhost/api/projects/${projectId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "First comment by commenter 1" }),
    }),
    { params: Promise.resolve({ id: projectId }) }
  );
  assert.equal(c1Res.status, 201);
  ownerCommentId = (await c1Res.json()).comment.id;

  auth = { sub: "commenter-2" };
  const c2Res = await createComment(
    new Request(`http://localhost/api/projects/${projectId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "Second comment by commenter 2" }),
    }),
    { params: Promise.resolve({ id: projectId }) }
  );
  assert.equal(c2Res.status, 201);
  otherUserCommentId = (await c2Res.json()).comment.id;
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const commentParams = (id, commentId) => ({ params: Promise.resolve({ id, commentId }) });
const deleteReq = (id, commentId) =>
  new Request(`http://localhost/api/projects/${id}/comments/${commentId}`, { method: "DELETE" });

test("unauthenticated requests to delete a comment are rejected with 401", async () => {
  auth = null;
  const res = await deleteComment(deleteReq(projectId, ownerCommentId), commentParams(projectId, ownerCommentId));
  assert.equal(res.status, 401);
  assert.equal(await prisma.comment.count({ where: { projectId } }), 2);
});

test("non-owner requests to delete another user's comment are rejected with 403", async () => {
  auth = { sub: "commenter-2" };
  const nonOwnerRes = await deleteComment(deleteReq(projectId, ownerCommentId), commentParams(projectId, ownerCommentId));
  assert.equal(nonOwnerRes.status, 403);

  auth = { sub: "project-author" };
  const projectAuthorRes = await deleteComment(deleteReq(projectId, ownerCommentId), commentParams(projectId, ownerCommentId));
  assert.equal(projectAuthorRes.status, 403);

  assert.equal(await prisma.comment.count({ where: { projectId } }), 2);
});

test("deleting a missing comment or comment from another project returns 404", async () => {
  auth = { sub: "commenter-1" };
  const missingRes = await deleteComment(deleteReq(projectId, "non-existent-id"), commentParams(projectId, "non-existent-id"));
  assert.equal(missingRes.status, 404);

  const wrongProjectRes = await deleteComment(
    deleteReq(otherProjectId, ownerCommentId),
    commentParams(otherProjectId, ownerCommentId)
  );
  assert.equal(wrongProjectRes.status, 404);
});

test("comment owner can delete their own comment while other comments remain intact", async () => {
  auth = { sub: "commenter-1" };
  const res = await deleteComment(deleteReq(projectId, ownerCommentId), commentParams(projectId, ownerCommentId));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);

  const projectRes = await getProject(
    new Request(`http://localhost/api/projects/${projectId}`),
    { params: Promise.resolve({ id: projectId }) }
  );
  assert.equal(projectRes.status, 200);
  const { project } = await projectRes.json();
  assert.equal(project._count.comments, 1);
  assert.equal(project.comments.length, 1);
  assert.equal(project.comments[0].id, otherUserCommentId);
  assert.equal(project.comments[0].content, "Second comment by commenter 2");
});

test("project detail UI renders delete control only for comment owner and updates list and count", async () => {
  const pagePath = resolve(process.cwd(), "src/app/projects/[id]/page.tsx");
  const source = await readFile(pagePath, "utf8");

  assert.match(source, /Boolean\(user && user\.id === c\.user\.id\)/);
  assert.match(source, /onClick=\{\(\) => deleteComment\(c\.id\)\}/);
  assert.match(source, /fetch\(`\/api\/projects\/\$\{id\}\/comments\/\$\{commentId\}`/);
  assert.match(source, /method:\s*"DELETE"/);
  assert.match(source, /current\.comments\.filter\(\(c\) => c\.id !== commentId\)/);
  assert.match(source, /comments:\s*nextComments\.length/);
  assert.match(source, /Yorumlar \(\{project\.comments\.length\}\)/);
});
