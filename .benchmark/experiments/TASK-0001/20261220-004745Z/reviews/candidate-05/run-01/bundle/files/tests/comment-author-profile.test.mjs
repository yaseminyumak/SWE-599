import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const utilsUrl = new URL("../src/lib/utils.ts", import.meta.url).href;
const uploadsUrl = new URL("../src/lib/uploads.ts", import.meta.url).href;
const validatorsUrl = new URL("../src/lib/validators.ts", import.meta.url).href;
const directory = await mkdtemp(join(tmpdir(), "elce-comment-profile-test-"));

let prisma;
let getProject;
let getUser;
let CommentList;
let formatDate;

const linkStub = "data:text/javascript,export default function Link({ href, children, ...props }) { return globalThis.commentProfileTest.React.createElement('a', { href, ...props }, children); }";

globalThis.commentProfileTest = { getAuthUser: async () => null, React };

registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "next/link": linkStub,
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.commentProfileTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.commentProfileTest.getAuthUser",
      "@/lib/utils": utilsUrl,
      "@/lib/uploads": uploadsUrl,
      "@/lib/validators": validatorsUrl,
    };
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".tsx")) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
        },
        fileName: fileURLToPath(url),
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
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
  globalThis.commentProfileTest.prisma = prisma;

  ({ GET: getProject } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: getUser } = await import("../src/app/api/users/[id]/route.ts"));
  ({ CommentList } = await import("../src/components/project/ProjectComments.tsx"));
  ({ formatDate } = await import("../src/lib/utils.ts"));

  await prisma.user.createMany({
    data: [
      { id: "author-1", name: "Ayşe Yılmaz", username: "ayse", email: "ayse@example.test", password: "hash" },
      { id: "commenter-1", name: "Mehmet Demir", username: "mehmet", email: "mehmet@example.test", password: "hash", bio: "Seramik ustası" },
      { id: "commenter-2", name: "Zeynep Kaya", username: "zeynep", email: "zeynep@example.test", password: "hash", bio: "Örgü sever" },
    ],
  });

  await prisma.craftProject.create({
    data: {
      id: "project-1",
      authorId: "author-1",
      title: "El Yapımı Kase",
      description: "Kil ile kase yapımı",
      category: "ceramics-clay",
    },
  });

  await prisma.comment.createMany({
    data: [
      {
        id: "comment-older",
        projectId: "project-1",
        userId: "commenter-1",
        content: "Harika görünüyor!",
        createdAt: new Date("2026-01-10T10:00:00.000Z"),
      },
      {
        id: "comment-newer",
        projectId: "project-1",
        userId: "commenter-2",
        content: "Renk seçimi çok güzel.",
        createdAt: new Date("2026-02-15T14:30:00.000Z"),
      },
    ],
  });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("comment author names link to each author's public profile while preserving content, order, and date", async () => {
  const projectRes = await getProject(
    new Request("http://localhost/api/projects/project-1"),
    { params: Promise.resolve({ id: "project-1" }) },
  );
  assert.equal(projectRes.status, 200);
  const { project } = await projectRes.json();

  assert.equal(project.comments.length, 2);
  assert.deepEqual(
    project.comments.map((c) => c.id),
    ["comment-newer", "comment-older"],
  );

  const html = renderToStaticMarkup(
    React.createElement(CommentList, { comments: project.comments }),
  );

  // AC-1: Each rendered comment author's name links to /profile/<authorId>
  const links = [...html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => ({
    href: m[1],
    text: m[2],
  }));

  assert.deepEqual(links, [
    { href: "/profile/commenter-2", text: "Zeynep Kaya" },
    { href: "/profile/commenter-1", text: "Mehmet Demir" },
  ]);

  // AC-2: Following each link resolves to the corresponding author's public profile
  for (const comment of project.comments) {
    const profileId = comment.user.id;
    const userRes = await getUser(
      new Request(`http://localhost/api/users/${profileId}`),
      { params: Promise.resolve({ id: profileId }) },
    );
    assert.equal(userRes.status, 200);
    const { user } = await userRes.json();
    assert.equal(user.id, comment.user.id);
    assert.equal(user.name, comment.user.name);
  }

  // Comment text, display order, and formatted date remain unchanged
  const newerIndex = html.indexOf("Renk seçimi çok güzel.");
  const olderIndex = html.indexOf("Harika görünüyor!");
  assert.ok(newerIndex !== -1);
  assert.ok(olderIndex !== -1);
  assert.ok(newerIndex < olderIndex);

  assert.ok(html.includes(formatDate(project.comments[0].createdAt)));
  assert.ok(html.includes(formatDate(project.comments[1].createdAt)));
});

test("empty comment list renders the empty-state message without links", () => {
  const html = renderToStaticMarkup(React.createElement(CommentList, { comments: [] }));
  assert.ok(html.includes("Henüz yorum yok."));
  assert.equal(html.includes("<a "), false);
});
