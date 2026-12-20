import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const read = (p) => readFile(resolve(process.cwd(), p), "utf8");

test("save API rejects unauthenticated PUT and DELETE with 401", async () => {
  const s = await read("src/app/api/projects/[id]/save/route.ts");
  assert.equal((s.match(/if \(!auth\) return NextResponse\.json\(\{ error: "Unauthorized" \}, \{ status: 401 \}\);/g) ?? []).length, 2);
});

test("save API uses session user only, never request-supplied user", async () => {
  const s = await read("src/app/api/projects/[id]/save/route.ts");
  assert.doesNotMatch(s, /req\.json|searchParams|userId: id/);
  assert.match(s, /userId: auth\.sub/);
});

test("save is idempotent upsert on user-project pair and only for published projects", async () => {
  const s = await read("src/app/api/projects/[id]/save/route.ts");
  assert.match(s, /findFirst\(\{\s*where: \{ id, status: "PUBLISHED" \}/);
  assert.match(s, /status: 404/);
  assert.match(s, /savedProject\.upsert/);
  assert.match(s, /userId_projectId: \{ userId: auth\.sub, projectId: id \}/);
});

test("unsave is idempotent deleteMany scoped to session user", async () => {
  const s = await read("src/app/api/projects/[id]/save/route.ts");
  assert.match(s, /savedProject\.deleteMany\(\{ where: \{ userId: auth\.sub, projectId: id \} \}\)/);
});

test("profile API returns saved list only to owner, published only", async () => {
  const s = await read("src/app/api/users/[id]/route.ts");
  assert.match(s, /auth\?\.sub === id \?/);
  assert.match(s, /project: \{ status: "PUBLISHED" \}/);
  assert.match(s, /userId: id,/);
});

test("profile page shows Kaydedilenler only when data present, with empty state", async () => {
  const s = await read("src/app/profile/[id]/page.tsx");
  assert.match(s, /profile\.savedProjects && \(/);
  assert.match(s, /Kaydedilenler/);
  assert.match(s, /Henüz kaydedilen proje yok\./);
});

test("project list and detail APIs expose savedByMe for current user only", async () => {
  for (const p of ["src/app/api/projects/route.ts", "src/app/api/projects/[id]/route.ts"]) {
    const s = await read(p);
    assert.match(s, /savedProjects: auth \? \{ where: \{ userId: auth\.sub \}/);
    assert.match(s, /savedByMe:/);
    assert.match(s, /savedProjects: undefined/);
  }
});

test("save button is accessible, shows states, and reports server result", async () => {
  const s = await read("src/components/project/SaveButton.tsx");
  assert.match(s, /aria-pressed=\{saved\}/);
  assert.match(s, /min-h-11 min-w-11/);
  assert.match(s, /Kaydedildi/);
  assert.match(s, /disabled=\{loading\}/);
  assert.match(s, /role="alert"/);
  assert.match(s, /onChange\(data\.saved\)/);
  assert.match(s, /method: saved \? "DELETE" : "PUT"/);
});

test("card and detail use SaveButton without resetting other state", async () => {
  const card = await read("src/components/project/ProjectCard.tsx");
  const detail = await read("src/app/projects/[id]/page.tsx");
  assert.match(card, /<SaveButton projectId=\{project\.id\} saved=\{saved\} onChange=\{setSaved\}/);
  assert.match(detail, /<SaveButton projectId=\{id\} saved=\{saved\} onChange=\{setSaved\}/);
  assert.match(detail, /setSaved\(data\.project\.savedByMe\)/);
});
