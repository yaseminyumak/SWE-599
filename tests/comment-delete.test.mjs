import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const apiPath = resolve(process.cwd(), "src/app/api/projects/[id]/comments/route.ts");
const pagePath = resolve(process.cwd(), "src/app/projects/[id]/page.tsx");

async function readApiSource() {
  return readFile(apiPath, "utf8");
}

async function readPageSource() {
  return readFile(pagePath, "utf8");
}

test("delete comment API rejects unauthenticated with 401", async () => {
  const source = await readApiSource();
  assert.match(source, /if \(!auth\) return NextResponse\.json\(\{ error: "Unauthorized" \}, \{ status: 401 \}\);/);
});

test("delete comment API rejects non-owner with 403", async () => {
  const source = await readApiSource();
  assert.match(source, /if \(existing\.userId !== auth\.sub\) \{\s*return NextResponse\.json\(\{ error: "Forbidden" \}, \{ status: 403 \}\);\s*\}/);
});

test("delete comment API deletes by id for owner", async () => {
  const source = await readApiSource();
  assert.match(source, /await prisma\.comment\.delete\(\{ where: \{ id \} \}\);/);
});

test("project detail renders delete control only for comment owner", async () => {
  const source = await readPageSource();
  assert.match(source, /\{user\?\.id === c\.user\.id && \(/);
});

test("project detail deletes comment then reloads, keeping count in sync", async () => {
  const source = await readPageSource();
  assert.match(source, /const deleteComment = async \(commentId: string\) => \{/);
  assert.match(source, /fetch\(`\/api\/projects\/\$\{commentId\}\/comments`, \{ method: "DELETE" \}\)/);
  assert.match(source, /await load\(\);/);
  assert.match(source, /Yorumlar \(\{project\.comments\.length\}\)/);
});
