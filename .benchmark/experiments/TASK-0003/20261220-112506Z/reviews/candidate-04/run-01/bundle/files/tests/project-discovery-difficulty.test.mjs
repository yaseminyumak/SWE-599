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
const directory = await mkdtemp(join(tmpdir(), "elce-discovery-test-"));
const source = (path) => new URL(`../src/${path}`, import.meta.url).href;
let prisma, listProjects, HomePage, ProjectCard;

// Exercise the page's actual event handlers and effects without a browser dependency.
const state = [];
let cursor = 0;
let previousDeps;
let pendingEffect;
globalThis.discoveryTest = {
  getAuthUser: async () => null,
  useState(initial) {
    const index = cursor++;
    if (!(index in state)) state[index] = initial;
    return [state[index], (value) => { state[index] = typeof value === "function" ? value(state[index]) : value; }];
  },
  useEffect(effect, deps) {
    if (!previousDeps || deps.some((dep, i) => dep !== previousDeps[i])) {
      previousDeps = deps;
      pendingEffect = effect;
    }
  },
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "next/link": "data:text/javascript,import React from 'react'; export default function Link({href,children,...props}) { return React.createElement('a',{href,...props},children) }",
      "next/image": "data:text/javascript,export default function Image() { return null }",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.discoveryTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.discoveryTest.getAuthUser",
      "@/components/AuthProvider": "data:text/javascript,export const useAuth = () => ({ user: null })",
    };
    if (specifier === "react" && context.parentURL === source("app/page.tsx")) {
      return nextResolve("data:text/javascript,export const useState = globalThis.discoveryTest.useState; export const useEffect = globalThis.discoveryTest.useEffect", context);
    }
    if (mocks[specifier]) return nextResolve(mocks[specifier], context);
    if (specifier.startsWith("@/")) return nextResolve(source(`${specifier.slice(2)}${specifier.includes("components/") ? ".tsx" : ".ts"}`), context);
    // data: modules cannot resolve bare imports relative to the project.
    if (specifier === "react" && context.parentURL?.startsWith("data:")) return nextResolve("react", { ...context, parentURL: import.meta.url });
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith(source("")) && url.endsWith(".tsx")) {
      const text = requireText(url);
      return { format: "module", shortCircuit: true, source: ts.transpileModule(text, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext } }).outputText };
    }
    return nextLoad(url, context);
  },
});

// Synchronous hooks need synchronous source reads.
function requireText(url) { return readFileSync(new URL(url), "utf8"); }

before(async () => {
  const databaseUrl = `file:${join(directory, "test.db")}`;
  const migration = spawnSync(process.execPath, [fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url)), "migrate", "deploy"], {
    cwd: root, env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);
  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.discoveryTest.prisma = prisma;
  ({ GET: listProjects } = await import("../src/app/api/projects/route.ts"));
  ({ default: HomePage } = await import("../src/app/page.tsx"));
  ({ ProjectCard } = await import("../src/components/project/ProjectCard.tsx"));
  await prisma.user.createMany({ data: [
    { id: "maker", name: "Maker", email: "maker@example.test", password: "hash" },
    { id: "fan", name: "Fan", email: "fan@example.test", password: "hash" },
  ] });
  await prisma.craftProject.createMany({ data: [
    { id: "easy-old", title: "Clay bowl", description: "Bowl", category: "pottery", difficulty: "easy", authorId: "maker", createdAt: new Date("2024-01-01") },
    { id: "easy-new", title: "Clay vase", description: "Vase", category: "ceramics-clay", difficulty: "easy", authorId: "maker", createdAt: new Date("2024-02-01") },
    { id: "medium", title: "Clay cup", description: "Cup", category: "ceramics-clay", difficulty: "medium", authorId: "maker", createdAt: new Date("2024-03-01") },
    { id: "hard", title: "Clay scarf", description: "Scarf", category: "yarn-knitting", difficulty: "hard", authorId: "maker", createdAt: new Date("2024-04-01") },
    { id: "none", title: "Other", description: "Other", category: "ceramics-clay", authorId: "maker", createdAt: new Date("2024-05-01") },
    { id: "draft", title: "Clay draft", description: "Draft", category: "ceramics-clay", difficulty: "easy", status: "DRAFT", authorId: "maker" },
  ] });
  await prisma.like.create({ data: { userId: "fan", projectId: "easy-old" } });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const card = { id: "test-id", title: "Project", description: "Description", category: "pottery", mediaUrls: "[]", author: { id: "maker", name: "Maker" }, _count: { likes: 0, comments: 0 }, createdAt: "2024-01-01" };

test("cards render only supported Turkish difficulty labels and preserve project links", () => {
  for (const [difficulty, label] of [["easy", "Kolay"], ["medium", "Orta"], ["hard", "Zor"]]) {
    const html = renderToStaticMarkup(React.createElement(ProjectCard, { project: { ...card, difficulty } }));
    assert.match(html, new RegExp(`>${label}</span>`));
    assert.equal((html.match(/href="\/projects\/test-id"/g) || []).length, 2);
  }
  for (const difficulty of [null, "", "unsupported", "toString", undefined]) {
    const html = renderToStaticMarkup(React.createElement(ProjectCard, { project: { ...card, difficulty } }));
    assert.doesNotMatch(html, />Kolay<|>Orta<|>Zor</);
    assert.doesNotMatch(html, /rounded-full bg-blush px-2 py-0\.5/);
  }
});

function render() { cursor = 0; return HomePage(); }
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!React.isValidElement(node)) return [];
  return [node, ...nodes(node.props.children)];
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join("");
  if (React.isValidElement(node)) return text(node.props.children);
  return typeof node === "string" ? node : "";
}
function find(tree, type, predicate) { return nodes(tree).find((node) => node.type === type && predicate(node)); }
function ids(tree) { return nodes(tree).filter((node) => node.type === ProjectCard).map((node) => node.props.project.id); }
function select(tree, label, value) {
  const element = find(tree, "label", (node) => text(node).startsWith(label));
  const control = find(element, "select", () => true);
  assert.ok(control, label);
  control.props.onChange({ target: { value } });
}
async function runEffect() {
  if (pendingEffect) {
    const effect = pendingEffect;
    pendingEffect = undefined;
    effect();
    // Resolve the API response and its JSON before rendering again.
    for (let i = 0; i < 50 && state[1]; i++) await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(state[1], false, "project request completed");
  }
}

test("difficulty combines with published search, category and sorting; clearing restores results", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (url) => listProjects(new Request(`http://localhost${url}`));
  try {
    state.length = 0; previousDeps = undefined;
    let tree = render(); await runEffect(); tree = render();
    assert.deepEqual(ids(tree), ["none", "hard", "medium", "easy-new", "easy-old"]);
    const difficultyControl = find(find(tree, "label", (node) => text(node).startsWith("Zorluk:")), "select", () => true);
    assert.deepEqual(nodes(difficultyControl).filter((node) => node.type === "option").map((node) => [node.props.value, text(node)]), [
      ["", "Tümü"], ["easy", "Kolay"], ["medium", "Orta"], ["hard", "Zor"],
    ]);
    select(tree, "Zorluk:", "hard"); tree = render();
    assert.deepEqual(ids(tree), ["hard"]);
    select(tree, "Zorluk:", "medium"); tree = render();
    assert.deepEqual(ids(tree), ["medium"]);
    select(tree, "Zorluk:", "easy"); tree = render();
    assert.deepEqual(ids(tree), ["easy-new", "easy-old"]);
    select(tree, "Sırala:", "popular"); tree = render();
    assert.deepEqual(ids(tree), ["easy-old", "easy-new"]);
    find(tree, "button", (node) => text(node) === "Seramik & Kil Sanatları").props.onClick(); tree = render();
    find(tree, "input", (node) => node.props.id === "project-search").props.onChange({ target: { value: "Clay" } }); tree = render();
    find(tree, "form", (node) => node.props.id === "proje-ara").props.onSubmit({ preventDefault() {} }); tree = render();
    await runEffect(); tree = render();
    assert.deepEqual(ids(tree), ["easy-old", "easy-new"]);
    select(tree, "Zorluk:", "medium"); tree = render();
    assert.deepEqual(ids(tree), ["medium"]);
    select(tree, "Zorluk:", "hard"); tree = render();
    assert.deepEqual(ids(tree), []);
    assert.ok(text(tree).includes("Aramana uygun proje bulunamadı."));
    select(tree, "Zorluk:", ""); tree = render();
    assert.deepEqual(ids(tree), ["easy-old", "medium", "easy-new"]);
    select(tree, "Zorluk:", "hard"); tree = render();
    find(tree, "button", (node) => text(node) === "Filtreleri temizle").props.onClick(); tree = render();
    await runEffect(); tree = render();
    assert.deepEqual(ids(tree), ["easy-old", "none", "hard", "medium", "easy-new"]);
    for (const node of nodes(tree).filter((node) => node.type === ProjectCard)) {
      assert.match(renderToStaticMarkup(React.createElement(ProjectCard, { project: node.props.project })), new RegExp(`href="/projects/${node.props.project.id}"`));
    }
  } finally { globalThis.fetch = originalFetch; }
});
