import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import ts from "typescript";

// Render the page's actual JSX and exercise its handlers with a small hook harness.
// This avoids requiring a browser or adding a DOM library to the project.
const harness = {
  states: [], index: 0, effects: [], mounted: false, user: null,
  useState(initial) {
    const index = this.index++;
    if (!(index in this.states)) this.states[index] = initial;
    return [this.states[index], (value) => {
      this.states[index] = typeof value === "function" ? value(this.states[index]) : value;
    }];
  },
  useEffect(effect) { if (!this.mounted) this.effects.push(effect); },
};
globalThis.commentUiTest = harness;

const mock = (source) => `data:text/javascript,${encodeURIComponent(source)}`;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL && decodeURIComponent(context.parentURL).endsWith("/src/app/projects/[id]/page.tsx")) {
      const mocks = {
        react: mock('export const Suspense = "suspense"; export const useState = (...args) => globalThis.commentUiTest.useState(...args); export const useEffect = (...args) => globalThis.commentUiTest.useEffect(...args);'),
        "next/navigation": mock('export const useParams = () => ({ id: "project" }); export const useRouter = () => ({ push() {} });'),
        "next/link": mock('export default "a";'),
        "@/components/AuthProvider": mock('export const useAuth = () => ({ user: globalThis.commentUiTest.user });'),
        "@/components/ui/Button": mock('export const Button = "button";'),
        "@/components/ui/Card": mock('export const Card = "section", CardContent = "div", CardHeader = "header";'),
        "@/components/ui/Avatar": mock('export const Avatar = "avatar";'),
        "@/lib/utils": mock('export const formatDate = (date) => date; export const getCategoryLabel = (category) => category;'),
      };
      if (mocks[specifier]) return nextResolve(mocks[specifier], context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (decodeURIComponent(url).endsWith("/src/app/projects/[id]/page.tsx")) {
      const source = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext },
      }).outputText;
      return { format: "module", source, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const { default: PageWrapper } = await import("../src/app/projects/[id]/page.tsx");
const Page = PageWrapper().props.children.type;
const render = () => { harness.index = 0; return Page(); };
const nodes = (node) => {
  if (node == null || typeof node === "boolean") return [];
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (typeof node !== "object") return [];
  return [node, ...nodes(node.props?.children)];
};
const text = (node) => {
  if (node == null || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(text).join("");
  return typeof node === "object" ? text(node.props?.children) : String(node);
};
const comments = [
  { id: "mine", content: "Mine", createdAt: "today", user: { id: "owner", name: "Owner" } },
  { id: "theirs", content: "Theirs", createdAt: "today", user: { id: "other", name: "Other" } },
];
const project = {
  id: "project", title: "Project", description: "Test", category: "test", mediaUrls: "[]",
  author: { id: "other", name: "Other" }, estimatedDuration: null, difficulty: null,
  materials: [], tools: [], steps: [], comments, _count: { likes: 0, comments: 2 },
  likedByMe: false, createdAt: "today",
};
const deleteButtons = (tree) => nodes(tree).filter((node) => node.type === "button" && text(node) === "Yorumu Sil");
const heading = (tree) => nodes(tree).find((node) => node.type === "h2" && text(node).startsWith("Yorumlar"));

async function mount(user = null) {
  Object.assign(harness, { states: [], index: 0, effects: [], mounted: false, user });
  render();
  harness.mounted = true;
  for (const effect of harness.effects) effect();
  await new Promise((resolve) => setImmediate(resolve));
  return render();
}

test("comment controls follow authentication and successful deletion updates the rendered list and count", async (t) => {
  let resolveDelete;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    if (options?.method === "DELETE") return new Promise((resolve) => { resolveDelete = resolve; });
    return { ok: true, json: async () => ({ project }) };
  });

  let tree = await mount();
  assert.equal(deleteButtons(tree).length, 0);
  assert.equal(text(heading(tree)), "Yorumlar (2)");

  harness.user = { id: "owner" };
  tree = render();
  assert.equal(deleteButtons(tree).length, 1);
  const pending = deleteButtons(tree)[0].props.onClick();
  tree = render();
  assert.equal(deleteButtons(tree)[0].props.disabled, true);
  assert.equal(text(heading(tree)), "Yorumlar (2)");
  assert.deepEqual(calls.at(-1), { url: "/api/projects/project/comments/mine", options: { method: "DELETE" } });
  resolveDelete({ ok: true });
  await pending;
  tree = render();
  assert.equal(text(heading(tree)), "Yorumlar (1)");
  assert.equal(deleteButtons(tree).length, 0);
  assert.ok(!text(tree).includes("Mine"));
  assert.ok(text(tree).includes("Theirs"));

  harness.user = { id: "other" };
  assert.equal(deleteButtons(render()).length, 1);
});

test("failed deletion preserves the comments and displays an error", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, options) => options?.method === "DELETE"
    ? { ok: false, status: 403 }
    : { ok: true, json: async () => ({ project }) });
  t.mock.method(console, "error", () => {});
  const initial = await mount({ id: "owner" });
  await deleteButtons(initial)[0].props.onClick();
  const tree = render();
  assert.equal(text(heading(tree)), "Yorumlar (2)");
  assert.ok(text(tree).includes("Mine"));
  assert.ok(text(tree).includes("Theirs"));
  assert.ok(text(tree).includes("Yorum silinemedi"));
});
