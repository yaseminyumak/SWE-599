import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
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
const pageUrl = new URL("../src/app/projects/[id]/page.tsx", import.meta.url).href;
const virtual = (name) => new URL(`./${name}.test-mock.mjs`, import.meta.url).href;
const mocks = {
  "next/server": "next/server.js",
  "next/link": "next/link.js",
  "next/navigation": virtual("navigation"),
  "@/components/AuthProvider": virtual("auth-provider"),
  "@/lib/prisma": virtual("prisma"),
  "@/lib/auth": virtual("auth"),
};
const virtualSources = {
  [virtual("react")]: `
    export { Suspense } from 'react';
    export const useEffect = () => {};
    export const useState = (initial) => {
      const index = globalThis.commentProfileTest.stateIndex++;
      return [index === 0 ? globalThis.commentProfileTest.project : index === 1 ? false : initial, () => {}];
    };
  `,
  [virtual("navigation")]: `export const useParams = () => ({ id: 'project' }); export const useRouter = () => ({});`,
  [virtual("auth-provider")]: `export const useAuth = () => ({ user: globalThis.commentProfileTest.viewer });`,
  [virtual("prisma")]: `export const prisma = globalThis.commentProfileTest.prisma;`,
  [virtual("auth")]: `export const getAuthUser = async () => null;`,
};

globalThis.commentProfileTest = {};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "react" && decodeURI(context.parentURL) === decodeURI(pageUrl)) {
      return { url: virtual("react"), shortCircuit: true };
    }
    if (virtualSources[mocks[specifier]]) return { url: mocks[specifier], shortCircuit: true };
    if (mocks[specifier]) return nextResolve(mocks[specifier], context);
    if (specifier.startsWith("@/")) {
      const path = specifier.slice(2);
      const ext = path.startsWith("components/") ? ".tsx" : ".ts";
      return nextResolve(new URL(`../src/${path}${ext}`, import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (virtualSources[url]) return { format: "module", source: virtualSources[url], shortCircuit: true };
    if (url.endsWith(".tsx")) {
      const source = ts.transpileModule(requireSource(url), {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext },
      }).outputText;
      return { format: "module", source, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

// Synchronous loader hooks need synchronous source reads.
const requireSource = (url) => readFileSync(fileURLToPath(url), "utf8");
const directory = await mkdtemp(join(tmpdir(), "elce-comment-profile-test-"));
let prisma;
let getProject;
let getProfile;
let Page;

before(async () => {
  const databaseUrl = `file:${join(directory, "test.db")}`;
  const migration = spawnSync(process.execPath, [fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url)), "migrate", "deploy"], {
    cwd: root, env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);
  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.commentProfileTest.prisma = prisma;
  ({ GET: getProject } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: getProfile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ default: Page } = await import(pageUrl));
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Project Owner", email: "owner@example.test", password: "hash" },
    { id: "first-user", name: "Same Name", email: "first@example.test", password: "hash" },
    { id: "second-user", name: "Same Name", email: "second@example.test", password: "hash" },
  ] });
  await prisma.craftProject.create({ data: {
    id: "project", authorId: "owner", title: "Project", description: "Description", category: "pottery",
    comments: { create: [
      { id: "older", userId: "first-user", content: "Older comment", createdAt: new Date("2024-01-15T12:00:00Z") },
      { id: "newer", userId: "second-user", content: "Newer comment & more", createdAt: new Date("2024-02-20T12:00:00Z") },
      { id: "newest", userId: "first-user", content: "Newest comment", createdAt: new Date("2024-03-25T12:00:00Z") },
    ] },
  } });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("comment names link to their authors' public profiles without changing comments", async () => {
  const params = (id) => ({ params: Promise.resolve({ id }) });
  const request = new Request("http://localhost/");
  const response = await getProject(request, params("project"));
  assert.equal(response.status, 200);
  const { project } = await response.json();
  assert.deepEqual(project.comments.map((comment) => comment.id), ["newest", "newer", "older"]);
  globalThis.commentProfileTest.project = project;

  for (const viewer of [null, { id: "first-user" }]) {
    globalThis.commentProfileTest.viewer = viewer;
    globalThis.commentProfileTest.stateIndex = 0;
    const html = renderToStaticMarkup(React.createElement(Page));
    const comments = [...html.matchAll(/<div class="border-b border-border pb-2">(.*?)<\/div><p class="text-sm text-foreground\/80">(.*?)<\/p><\/div>/g)];
    assert.equal(comments.length, 3);
    const dateFormat = new Intl.DateTimeFormat("tr-TR", { month: "short", day: "numeric", year: "numeric" });
    const expected = [
      ["first-user", dateFormat.format(new Date("2024-03-25T12:00:00Z")), "Newest comment"],
      ["second-user", dateFormat.format(new Date("2024-02-20T12:00:00Z")), "Newer comment &amp; more"],
      ["first-user", dateFormat.format(new Date("2024-01-15T12:00:00Z")), "Older comment"],
    ];
    for (const [index, [id, date, content]] of expected.entries()) {
      assert.match(comments[index][1], new RegExp(`<a[^>]*href="/profile/${id}"[^>]*>Same Name</a>`));
      assert.ok(comments[index][1].includes(`>${date}</span>`));
      assert.equal(comments[index][2], content);
      const profile = await getProfile(request, params(id));
      assert.equal(profile.status, 200);
      assert.equal((await profile.json()).user.id, id);
    }
  }
  // The linked route reads the same ID when requesting the public profile.
  const profilePage = await readFile(new URL("../src/app/profile/[id]/page.tsx", import.meta.url), "utf8");
  assert.match(profilePage, /fetch\(`\/api\/users\/\$\{id\}`/);
});
