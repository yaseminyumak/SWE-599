import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const read = (path) => readFile(resolve(process.cwd(), path), "utf8");
const saveApi = () => read("src/app/api/projects/[id]/save/route.ts");
const usersApi = () => read("src/app/api/users/[id]/route.ts");
const saveButton = () => read("src/components/project/SaveButton.tsx");

test("save and unsave reject unauthenticated requests with 401", async () => {
  const source = await saveApi();
  const matches = source.match(/if \(!auth\) return NextResponse\.json\(\{ error: "Unauthorized" \}, \{ status: 401 \}\);/g) ?? [];
  assert.equal(matches.length, 2);
  assert.match(source, /export async function PUT\(/);
  assert.match(source, /export async function DELETE\(/);
});

test("save records are always scoped to the authenticated user", async () => {
  const source = await saveApi();
  assert.doesNotMatch(source, /req\.json\(\)|searchParams/);
  assert.match(source, /userId_projectId: \{ userId: auth\.sub, projectId: id \}/);
  assert.match(source, /create: \{ userId: auth\.sub, projectId: id \}/);
  assert.match(source, /deleteMany\(\{ where: \{ userId: auth\.sub, projectId: id \} \}\)/);
});

test("saving is idempotent and only allowed for published projects", async () => {
  const source = await saveApi();
  assert.match(source, /savedProject\.upsert\(/);
  assert.match(source, /update: \{\}/);
  assert.match(source, /error\.code === "P2002"/);
  assert.match(source, /if \(project\?\.status !== "PUBLISHED"\) \{\s*return NextResponse\.json\(\{ error: "Not found" \}, \{ status: 404 \}\);/);
});

test("schema enforces a unique user-project pair with cascade deletes", async () => {
  const schema = await read("prisma/schema.prisma");
  const model = schema.match(/model SavedProject \{[\s\S]*?\n\}/)[0];
  assert.match(model, /@@unique\(\[userId, projectId\]\)/);
  assert.match(model, /project\s+CraftProject\s+@relation\([^)]*onDelete: Cascade\)/);
});

test("saved projects are returned only to the profile owner and only when published", async () => {
  const source = await usersApi();
  assert.match(source, /const savedProjects = auth\?\.sub === id \? \(await prisma\.savedProject\.findMany\(\{\s*where: \{ userId: id, project: \{ status: "PUBLISHED" \} \}/);
  assert.match(source, /\.\.\.\(savedProjects \? \{ savedProjects \} : \{\}\)/);
  assert.match(source, /"Cache-Control": "private, no-store"/);
});

test("project APIs expose savedByMe for the current viewer only", async () => {
  for (const path of ["src/app/api/projects/route.ts", "src/app/api/projects/[id]/route.ts"]) {
    const source = await read(path);
    assert.match(source, /savedProjects: auth \? \{ where: \{ userId: auth\.sub \}, select: \{ id: true \} \} : false/);
    assert.match(source, /savedProjects: undefined/);
  }
});

test("profile renders private Kaydedilenler section only for the owner, with empty state", async () => {
  const source = await read("src/app/profile/[id]/page.tsx");
  assert.match(source, /\{user\?\.id === profile\.id && profile\.savedProjects && \(/);
  assert.match(source, />Kaydedilenler</);
  assert.match(source, /Henüz kaydedilmiş proje yok\./);
});

test("card and detail page update saved state immediately while keeping other state", async () => {
  const card = await read("src/components/project/ProjectCard.tsx");
  assert.match(card, /const \[saved, setSaved\] = useState\(project\.savedByMe \?\? false\);/);
  assert.match(card, /<SaveButton projectId=\{project\.id\} projectTitle=\{project\.title\} saved=\{saved\} onSavedChange=\{setSaved\} \/>/);
  const detail = await read("src/app/projects/[id]/page.tsx");
  assert.match(detail, /setSaved\(data\.project\.savedByMe \?\? false\);/);
  assert.match(detail, /onSavedChange=\{setSaved\} appearance="labeled"/);
  const button = await saveButton();
  assert.match(button, /onSavedChange\(data\.saved\);/);
  assert.doesNotMatch(button, /load\(\)|location\.reload/);
});

test("save control is accessible with loading, error and stable size", async () => {
  const source = await saveButton();
  assert.match(source, /type="button"/);
  assert.match(source, /aria-pressed=\{saved\}/);
  assert.match(source, /aria-busy=\{pending\}/);
  assert.match(source, /aria-label=\{label\}/);
  assert.match(source, /focus-visible:outline-2/);
  assert.match(source, /h-11 w-11/);
  assert.match(source, /role="status"/);
  assert.match(source, /role="alert" className="absolute/);
  assert.match(source, /method: saved \? "DELETE" : "PUT"/);
});
