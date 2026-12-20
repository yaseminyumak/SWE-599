import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const pagePath = resolve(process.cwd(), "src/app/projects/[id]/page.tsx");

async function readProjectDetailSource() {
  return readFile(pagePath, "utf8");
}

test("comment author names link to the public profile route by comment user id", async () => {
  const source = await readProjectDetailSource();
  assert.match(
    source,
    /<Link\s+href=\{`\/profile\/\$\{c\.user\.id\}`\}[^>]*>\{c\.user\.name\}<\/Link>/,
  );
});

test("comment content and displayed date rendering remain unchanged", async () => {
  const source = await readProjectDetailSource();
  assert.match(source, /<span className="text-foreground\/60">\{formatDate\(c\.createdAt\)\}<\/span>/);
  assert.match(source, /<p className="text-sm text-foreground\/80">\{c\.content\}<\/p>/);
});

test("comment render order remains mapped directly from project.comments", async () => {
  const source = await readProjectDetailSource();
  assert.match(source, /project\.comments\.map\(\(c\) => \(/);
});
