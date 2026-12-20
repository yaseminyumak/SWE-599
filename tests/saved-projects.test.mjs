import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const validators = new URL("../src/lib/validators.ts", import.meta.url).href;
const uploads = new URL("../src/lib/uploads.ts", import.meta.url).href;
const directory = await mkdtemp(join(tmpdir(), "elce-saved-projects-test-"));

let prisma;
let auth = null;
let saveProject;
let unsaveProject;
let getProject;
let listProjects;
let getUserProfile;

globalThis.savedProjectsTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.savedProjectsTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.savedProjectsTest.getAuthUser",
      "@/lib/validators": validators,
      "@/lib/uploads": uploads,
    };
    return nextResolve(mocks[specifier] ?? specifier, context);
  },
});

before(async () => {
  const databaseUrl = `file:${join(directory, "test.db")}`;
  const migration = spawnSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: root,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: "utf8",
  });
  assert.equal(migration.status, 0, migration.stderr || migration.stdout);

  prisma = new PrismaClient({ datasourceUrl: databaseUrl });
  globalThis.savedProjectsTest.prisma = prisma;

  ({ PUT: saveProject, DELETE: unsaveProject } = await import("../src/app/api/projects/[id]/save/route.ts"));
  ({ GET: getProject } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: listProjects } = await import("../src/app/api/projects/route.ts"));
  ({ GET: getUserProfile } = await import("../src/app/api/users/[id]/route.ts"));

  await prisma.user.createMany({
    data: [
      { id: "alice", name: "Alice", email: "alice@example.test", password: "hash" },
      { id: "bob", name: "Bob", email: "bob@example.test", password: "hash" },
    ],
  });

  await prisma.craftProject.createMany({
    data: [
      {
        id: "pub-1",
        authorId: "bob",
        title: "Seramik Vazo",
        description: "El yapımı seramik vazo projesi",
        category: "pottery",
        status: "PUBLISHED",
      },
      {
        id: "pub-2",
        authorId: "alice",
        title: "Örgü Atkı",
        description: "Yumuşak yün atkı projesi",
        category: "yarn-knitting",
        status: "PUBLISHED",
      },
      {
        id: "draft-1",
        authorId: "bob",
        title: "Taslak Proje",
        description: "Henüz yayınlanmamış taslak",
        category: "pottery",
        status: "DRAFT",
      },
      {
        id: "will-unpublish",
        authorId: "bob",
        title: "Sonradan Taslak",
        description: "Önce yayınlı sonra taslak",
        category: "pottery",
        status: "PUBLISHED",
      },
      {
        id: "will-delete",
        authorId: "bob",
        title: "Silinecek Proje",
        description: "Silinecek yayınlı proje",
        category: "pottery",
        status: "PUBLISHED",
      },
    ],
  });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });

test("unauthenticated and invalid-session save/unsave requests are rejected with 401", async () => {
  auth = null;
  const req = new Request("http://localhost/api/projects/pub-1/save");
  assert.equal((await saveProject(req, params("pub-1"))).status, 401);
  assert.equal((await unsaveProject(req, params("pub-1"))).status, 401);

  auth = { sub: "non-existent-user", email: "ghost@example.test" };
  assert.equal((await saveProject(req, params("pub-1"))).status, 401);
  assert.equal((await unsaveProject(req, params("pub-1"))).status, 401);
  assert.equal(await prisma.savedProject.count(), 0);
});

test("unpublished and non-existent projects cannot be saved", async () => {
  auth = { sub: "alice", email: "alice@example.test" };
  const req = new Request("http://localhost/api/projects/draft-1/save");

  assert.equal((await saveProject(req, params("draft-1"))).status, 404);
  assert.equal((await saveProject(req, params("missing-project"))).status, 404);
  assert.equal((await unsaveProject(req, params("missing-project"))).status, 404);
  assert.equal(await prisma.savedProject.count(), 0);
});

test("saving and unsaving a published project is idempotent and isolated per user", async () => {
  auth = { sub: "alice", email: "alice@example.test" };
  const req = new Request("http://localhost/api/projects/pub-1/save", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId: "bob" }),
  });

  // First save
  const res1 = await saveProject(req, params("pub-1"));
  assert.equal(res1.status, 200);
  assert.deepEqual(await res1.json(), { saved: true });

  // Repeated save does not create duplicates or fail
  const res2 = await saveProject(req, params("pub-1"));
  assert.equal(res2.status, 200);
  assert.deepEqual(await res2.json(), { saved: true });
  assert.equal(
    await prisma.savedProject.count({ where: { userId: "alice", projectId: "pub-1" } }),
    1
  );
  // Attempting to pass userId: "bob" in body did not create a record for bob
  assert.equal(
    await prisma.savedProject.count({ where: { userId: "bob", projectId: "pub-1" } }),
    0
  );

  // Another user (bob) calling DELETE cannot delete alice's saved record
  auth = { sub: "bob", email: "bob@example.test" };
  const bobDeleteRes = await unsaveProject(
    new Request("http://localhost/api/projects/pub-1/save", { method: "DELETE" }),
    params("pub-1")
  );
  assert.equal(bobDeleteRes.status, 200);
  assert.deepEqual(await bobDeleteRes.json(), { saved: false });
  assert.equal(
    await prisma.savedProject.count({ where: { userId: "alice", projectId: "pub-1" } }),
    1
  );

  // Alice unsaves twice (idempotent)
  auth = { sub: "alice", email: "alice@example.test" };
  const unsave1 = await unsaveProject(
    new Request("http://localhost/api/projects/pub-1/save", { method: "DELETE" }),
    params("pub-1")
  );
  assert.equal(unsave1.status, 200);
  assert.deepEqual(await unsave1.json(), { saved: false });

  const unsave2 = await unsaveProject(
    new Request("http://localhost/api/projects/pub-1/save", { method: "DELETE" }),
    params("pub-1")
  );
  assert.equal(unsave2.status, 200);
  assert.deepEqual(await unsave2.json(), { saved: false });
  assert.equal(
    await prisma.savedProject.count({ where: { userId: "alice", projectId: "pub-1" } }),
    0
  );
});

test("saved projects are returned only in the owner's private profile and exclude unpublished or deleted projects", async () => {
  auth = { sub: "alice", email: "alice@example.test" };
  await saveProject(new Request("http://localhost/api/projects/pub-1/save"), params("pub-1"));
  await saveProject(new Request("http://localhost/api/projects/will-unpublish/save"), params("will-unpublish"));
  await saveProject(new Request("http://localhost/api/projects/will-delete/save"), params("will-delete"));

  // Unpublish one and delete the other
  await prisma.craftProject.update({
    where: { id: "will-unpublish" },
    data: { status: "DRAFT" },
  });
  await prisma.craftProject.delete({ where: { id: "will-delete" } });

  // Owner sees only published saved projects
  const ownerRes = await getUserProfile(new Request("http://localhost/api/users/alice"), params("alice"));
  assert.equal(ownerRes.status, 200);
  const ownerData = await ownerRes.json();
  assert.deepEqual(
    ownerData.user.savedProjects.map((p) => p.id),
    ["pub-1"]
  );
  assert.equal(ownerData.user.savedProjects[0].savedByMe, true);

  // Another authenticated user (bob) does NOT receive savedProjects
  auth = { sub: "bob", email: "bob@example.test" };
  const bobRes = await getUserProfile(new Request("http://localhost/api/users/alice"), params("alice"));
  assert.equal(bobRes.status, 200);
  const bobData = await bobRes.json();
  assert.equal("savedProjects" in bobData.user, false);

  // Guest does NOT receive savedProjects
  auth = null;
  const guestRes = await getUserProfile(new Request("http://localhost/api/users/alice"), params("alice"));
  assert.equal(guestRes.status, 200);
  const guestData = await guestRes.json();
  assert.equal("savedProjects" in guestData.user, false);
});

test("project list and detail endpoints return accurate savedByMe state per user", async () => {
  // Alice has pub-1 saved from previous test
  auth = { sub: "alice", email: "alice@example.test" };
  const listAlice = await (await listProjects(new Request("http://localhost/api/projects"))).json();
  const alicePub1 = listAlice.projects.find((p) => p.id === "pub-1");
  const alicePub2 = listAlice.projects.find((p) => p.id === "pub-2");
  assert.equal(alicePub1.savedByMe, true);
  assert.equal(alicePub2.savedByMe, false);

  const detailAlice = await (
    await getProject(new Request("http://localhost/api/projects/pub-1"), params("pub-1"))
  ).json();
  assert.equal(detailAlice.project.savedByMe, true);

  // Bob has not saved pub-1
  auth = { sub: "bob", email: "bob@example.test" };
  const detailBob = await (
    await getProject(new Request("http://localhost/api/projects/pub-1"), params("pub-1"))
  ).json();
  assert.equal(detailBob.project.savedByMe, false);

  // Guest sees savedByMe: false
  auth = null;
  const detailGuest = await (
    await getProject(new Request("http://localhost/api/projects/pub-1"), params("pub-1"))
  ).json();
  assert.equal(detailGuest.project.savedByMe, false);
});

test("card, detail page, and profile page implement accessible save controls and private Kaydedilenler section", async () => {
  const [cardSrc, detailSrc, profileSrc] = await Promise.all([
    readFile(new URL("../src/components/project/ProjectCard.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/projects/[id]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/profile/[id]/page.tsx", import.meta.url), "utf8"),
  ]);

  // ProjectCard accessible & non-shifting save button
  assert.match(cardSrc, /aria-pressed=\{saved\}/);
  assert.match(cardSrc, /aria-busy=\{saving\}/);
  assert.match(cardSrc, /h-11 w-11/);
  assert.match(cardSrc, /role="status"/);
  assert.match(cardSrc, /role="alert"/);
  assert.match(cardSrc, /method:\s*nextSaved\s*\?\s*"PUT"\s*:\s*"DELETE"/);

  // ProjectDetailPage updates saved state without calling load() (preserving comment/like state)
  assert.match(detailSrc, /const toggleSave = async \(\) => \{/);
  assert.match(detailSrc, /aria-pressed=\{saved\}/);
  assert.match(detailSrc, /aria-busy=\{saveLoading\}/);
  assert.match(detailSrc, /min-h-11 min-w-\[140px\]/);
  assert.match(detailSrc, /setSaved\(confirmedSaved\)/);
  assert.doesNotMatch(
    detailSrc.slice(detailSrc.indexOf("const toggleSave"), detailSrc.indexOf("const submitComment")),
    /await load\(\)/
  );

  // ProfilePage renders private Kaydedilenler section only for owner with empty state
  assert.match(profileSrc, /\{isOwner && \(\s*<section aria-labelledby="profile-saved-heading"/);
  assert.match(profileSrc, />Kaydedilenler<\/h2>/);
  assert.match(profileSrc, /Henüz kaydedilmiş proje yok\./);
});
