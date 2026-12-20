import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const source = await readFile(new URL("../src/app/projects/[id]/page.tsx", import.meta.url), "utf8");
const comments = source.slice(source.indexOf("project.comments.map("));

test("comment author name links to the author's public profile", () => {
  assert.match(comments, /<Link href=\{`\/profile\/\$\{c\.user\.id\}`\}[^>]*>\{c\.user\.name\}<\/Link>/);
});

test("comment date and content rendering are unchanged", () => {
  assert.ok(comments.includes("{formatDate(c.createdAt)}"));
  assert.ok(comments.includes("{c.content}"));
  assert.ok(comments.indexOf("{c.user.name}") < comments.indexOf("{formatDate(c.createdAt)}"));
});
