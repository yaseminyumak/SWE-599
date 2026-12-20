import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import ts from "typescript";
import vm from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const directory = await mkdtemp(join(tmpdir(), "elce-saved-test-"));
let prisma, auth = null, save, unsave, profile, list, detail;
globalThis.savedTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.savedTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.savedTest.getAuthUser",
      "@/lib/validators": new URL("../src/lib/validators.ts", import.meta.url).href,
      "@/lib/uploads": new URL("../src/lib/uploads.ts", import.meta.url).href,
    };
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
});

before(async () => {
  const databaseUrl = `file:${join(directory, "test.db")}`;
  const migration = spawnSync(process.execPath, [join(root, "node_modules/prisma/build/index.js"), "migrate", "deploy"], {
    cwd: root, env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);
  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.savedTest.prisma = prisma;
  ({ PUT: save, DELETE: unsave } = await import("../src/app/api/projects/[id]/save/route.ts"));
  ({ GET: profile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ GET: list } = await import("../src/app/api/projects/route.ts"));
  ({ GET: detail } = await import("../src/app/api/projects/[id]/route.ts"));
  await prisma.user.createMany({ data: [
    { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
    { id: "visitor", name: "Visitor", email: "visitor@example.test", password: "hash" },
  ] });
  await prisma.craftProject.createMany({ data: [
    { id: "published", authorId: "owner", title: "Published", description: "Project", category: "pottery" },
    { id: "draft", authorId: "owner", title: "Draft", description: "Project", category: "pottery", status: "DRAFT" },
    { id: "removed", authorId: "owner", title: "Removed", description: "Project", category: "pottery" },
  ] });
});
after(async () => { await prisma?.$disconnect(); await rm(directory, { recursive: true, force: true }); });
const params = (id) => ({ params: Promise.resolve({ id }) });
const req = () => new Request("http://localhost/api/projects/published/save", { method: "PUT", body: JSON.stringify({ userId: "owner" }) });
const getProfile = async (id) => (await (await profile(new Request(`http://localhost/api/users/${id}`), params(id))).json()).user;
const getDetail = async (id) => (await (await detail(new Request(`http://localhost/api/projects/${id}`), params(id))).json()).project;
const getList = async () => (await (await list(new Request("http://localhost/api/projects"))).json()).projects;

test("save and unsave require authentication and never act on another user", async () => {
  auth = null;
  assert.equal((await save(req(), params("published"))).status, 401);
  assert.equal((await unsave(req(), params("published"))).status, 401);
  auth = { sub: "missing-user" };
  assert.equal((await save(req(), params("published"))).status, 401);
  assert.equal((await unsave(req(), params("published"))).status, 401);
  auth = { sub: "owner" };
  assert.equal((await save(req(), params("published"))).status, 200);
  auth = { sub: "visitor" };
  assert.equal((await unsave(req(), params("published"))).status, 200);
  assert.equal(await prisma.savedProject.count({ where: { userId: "owner", projectId: "published" } }), 1);
  assert.equal((await save(req(), params("published"))).status, 200);
  assert.equal(await prisma.savedProject.count({ where: { userId: "visitor", projectId: "published" } }), 1);
  assert.equal(await prisma.savedProject.count({ where: { userId: "owner", projectId: "published" } }), 1);
  assert.equal("savedProjects" in await getProfile("owner"), false);
  auth = null;
  assert.equal("savedProjects" in await getProfile("owner"), false);
});

test("save and unsave are idempotent and only published projects can be saved", async () => {
  auth = { sub: "visitor" };
  for (const response of await Promise.all([save(req(), params("published")), save(req(), params("published"))])) {
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { savedByMe: true });
  }
  assert.equal(await prisma.savedProject.count({ where: { userId: "visitor", projectId: "published" } }), 1);
  for (const id of ["draft", "missing"]) assert.equal((await save(req(), params(id))).status, 404);
  assert.equal(await prisma.savedProject.count({ where: { projectId: "draft" } }), 0);
  for (let i = 0; i < 2; i++) {
    const response = await unsave(req(), params("published"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { savedByMe: false });
  }
  assert.equal(await prisma.savedProject.count({ where: { userId: "visitor", projectId: "published" } }), 0);
  assert.equal(await prisma.savedProject.count({ where: { userId: "owner", projectId: "published" } }), 1);
});

test("private profile and project responses contain only the current viewer's saved state", async () => {
  auth = { sub: "owner" };
  await save(req(), params("removed"));
  await prisma.savedProject.create({ data: { userId: "owner", projectId: "draft" } });
  await prisma.craftProject.delete({ where: { id: "removed" } });
  const owner = await getProfile("owner");
  assert.deepEqual(owner.savedProjects.map((p) => p.id), ["published"]);
  assert.equal(owner.savedProjects[0].author.id, "owner");
  assert.equal(owner.savedProjects[0].savedByMe, true);
  assert.equal(owner.projects.find((p) => p.id === "published").savedByMe, true);
  assert.equal((await getDetail("published")).savedByMe, true);
  assert.equal((await getList()).find((p) => p.id === "published").savedByMe, true);
  assert.equal("savedProjects" in await getDetail("published"), false);
  assert.equal("savedProjects" in (await getList()).find((p) => p.id === "published"), false);
  auth = { sub: "visitor" };
  assert.equal("savedProjects" in await getProfile("owner"), false);
  assert.equal((await getDetail("published")).savedByMe, false);
  assert.equal((await getList()).find((p) => p.id === "published").savedByMe, false);
  assert.deepEqual((await getProfile("visitor")).savedProjects, []);
  auth = null;
  assert.equal("savedProjects" in await getProfile("owner"), false);
  assert.equal((await getDetail("published")).savedByMe, false);
  auth = { sub: "owner" };
  await prisma.craftProject.update({ where: { id: "published" }, data: { status: "DRAFT" } });
  assert.deepEqual((await getProfile("owner")).savedProjects, []);
  assert.equal((await save(req(), params("published"))).status, 404);
  assert.equal((await unsave(req(), params("published"))).status, 200);
});

test("save control updates immediately on success and reports loading and errors", async () => {
  const source = await readFile(new URL("../src/components/project/SaveButton.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  let states = [], index = 0, effects = [], effectDeps = [], user = { id: "owner" }, navigated;
  const window = new EventTarget();
  let finish;
  const calls = [];
  const fetch = (url, options) => {
    calls.push({ url, ...options });
    return new Promise((resolve) => { finish = resolve; });
  };
  const hooks = {
    useState(initial) {
      const slot = index++;
      if (!(slot in states)) states[slot] = initial;
      return [states[slot], (value) => { states[slot] = typeof value === "function" ? value(states[slot]) : value; }];
    },
    useRef(initial) { const slot = index++; return states[slot] ??= { current: initial }; },
    useEffect(fn, deps) {
      const slot = index++;
      if (!effectDeps[slot] || deps.some((item, i) => item !== effectDeps[slot][i])) {
        effectDeps[slot] = deps;
        effects.push(fn);
      }
    },
  };
  const jsx = (type, props) => ({ type, props });
  const modules = {
    react: hooks,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "next/navigation": { useRouter: () => ({ push: (url) => { navigated = url; } }) },
    "lucide-react": { Bookmark: "Bookmark", LoaderCircle: "LoaderCircle" },
    "@/components/AuthProvider": { useAuth: () => ({ user, loading: false }) },
  };
  const exports = {};
  vm.runInNewContext(compiled, { exports, require: (id) => modules[id], window, CustomEvent, fetch, console });
  let changes = [];
  const props = { projectId: "published", initialSaved: false, onChange: (saved) => changes.push(saved) };
  const render = () => {
    index = 0; effects = [];
    const tree = exports.SaveButton(props);
    effects.forEach((effect) => effect());
    return tree;
  };
  const button = (tree) => tree.props.children[0];
  const alert = (tree) => tree.props.children[2];
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  let tree = render();
  assert.equal(button(tree).props["aria-pressed"], false);
  button(tree).props.onClick();
  tree = render();
  assert.equal(button(tree).props.disabled, true);
  assert.equal(button(tree).props["aria-busy"], true);
  assert.equal(calls[0].method, "PUT");
  finish({ ok: true, json: async () => ({ savedByMe: true }) });
  await tick();
  tree = render();
  assert.equal(button(tree).props["aria-pressed"], true);
  assert.equal(button(tree).props["aria-label"], "Kaydedilenlerden çıkar");
  assert.deepEqual(changes, [true]);
  window.dispatchEvent(new CustomEvent("project-save-change", { detail: { projectId: "published", userId: "visitor", saved: false } }));
  assert.equal(button(render()).props["aria-pressed"], true);
  window.dispatchEvent(new CustomEvent("project-save-change", { detail: { projectId: "published", userId: "owner", saved: false } }));
  assert.equal(button(render()).props["aria-pressed"], false);
  window.dispatchEvent(new CustomEvent("project-save-change", { detail: { projectId: "published", userId: "owner", saved: true } }));
  tree = render();
  button(tree).props.onClick();
  assert.equal(calls[1].method, "DELETE");
  finish({ ok: false, status: 500 });
  await tick();
  tree = render();
  assert.equal(button(tree).props["aria-pressed"], true);
  assert.match(alert(tree).props.children, /güncellenemedi/);
  assert.equal(alert(tree).props.role, "alert");
  button(tree).props.onClick();
  finish({ ok: true, json: async () => ({ savedByMe: false }) });
  await tick();
  tree = render();
  assert.equal(button(tree).props["aria-pressed"], false);
  assert.deepEqual(changes, [true, false]);
  user = null;
  tree = render();
  button(tree).props.onClick();
  assert.equal(navigated, "/login");
  assert.equal(calls.length, 3);
});

test("cards, details and the owner-only profile wire accessible saved and empty states without reloading interactions", async () => {
  const card = await readFile(new URL("../src/components/project/ProjectCard.tsx", import.meta.url), "utf8");
  const detailPage = await readFile(new URL("../src/app/projects/[id]/page.tsx", import.meta.url), "utf8");
  const profilePage = await readFile(new URL("../src/app/profile/[id]/page.tsx", import.meta.url), "utf8");
  const control = await readFile(new URL("../src/components/project/SaveButton.tsx", import.meta.url), "utf8");
  assert.match(card, /<SaveButton[^>]*projectId=\{project.id\} initialSaved=\{!!project.savedByMe\}/);
  assert.match(detailPage, /<SaveButton[^>]*projectId=\{id\} initialSaved=\{project.savedByMe\}/);
  assert.match(detailPage, /value=\{comment\}/);
  assert.match(detailPage, /aria-pressed=\{liked\}/);
  assert.match(profilePage, /user\?\.id === profile\.id && profile\.savedProjects/);
  assert.match(profilePage, /Kaydedilenler/);
  assert.match(profilePage, /Henüz kaydedilmiş proje yok/);
  assert.match(control, /min-h-11/);
  assert.match(control, /focus-visible:outline/);
  assert.match(control, /role="status"/);
  assert.doesNotMatch(control, /router\.refresh|window\.location|setProject\(/);
});
