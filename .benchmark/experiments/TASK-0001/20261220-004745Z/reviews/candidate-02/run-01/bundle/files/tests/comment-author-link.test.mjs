import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const utils = new URL("../src/lib/utils.ts", import.meta.url).href;
const componentPath = fileURLToPath(new URL("../src/components/project/CommentItem.tsx", import.meta.url));
const projectPagePath = fileURLToPath(new URL("../src/app/projects/[id]/page.tsx", import.meta.url));

registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = { "next/link": "next/link.js", "@/lib/utils": utils };
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".tsx")) return nextLoad(url, context);
    const { source } = nextLoad(url, { ...context, format: "module" });
    const { outputText } = ts.transpileModule(String(source), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const { CommentItem } = await import(componentPath);
const { formatDate } = await import(utils);

const comments = [
  { id: "c1", content: "İlk yorum <güzel>", createdAt: "2026-01-05T10:00:00.000Z", user: { id: "user-a", name: "Ayşe" } },
  { id: "c2", content: "İkinci yorum", createdAt: "2026-03-15T10:00:00.000Z", user: { id: "user-b", name: "Mehmet" } },
];

const render = (comment) => renderToStaticMarkup(createElement(CommentItem, { comment }));
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

test("comment author name links to the author's public profile (AC-1)", () => {
  for (const comment of comments) {
    const html = render(comment);
    const link = html.match(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/);
    assert.ok(link, `expected an author link in ${html}`);
    assert.equal(link[1], `/profile/${comment.user.id}`);
    assert.equal(link[2], comment.user.name);
  }
});

test("comment text and displayed date stay unchanged (AC-2)", () => {
  for (const comment of comments) {
    const html = render(comment);
    assert.ok(html.includes(`>${escape(comment.content)}</p>`), html);
    assert.ok(html.includes(`>${formatDate(comment.createdAt)}</span>`), html);
    assert.equal((html.match(/<a /g) ?? []).length, 1, "only the author name is linked");
  }
});

test("project page renders every comment through CommentItem in API order", async () => {
  const source = await readFile(projectPagePath, "utf8");
  assert.match(source, /project\.comments\.map\(\(c\) => \(\s*<CommentItem key=\{c\.id\} comment=\{c\} \/>/);
});

test("profile route exists for the linked path", async () => {
  await readFile(fileURLToPath(new URL("../src/app/profile/[id]/page.tsx", import.meta.url)), "utf8");
});
