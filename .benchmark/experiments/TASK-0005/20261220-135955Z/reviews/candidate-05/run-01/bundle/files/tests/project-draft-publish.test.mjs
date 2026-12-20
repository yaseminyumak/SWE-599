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
const directory = await mkdtemp(join(tmpdir(), "elce-draft-publish-test-"));

let prisma;
let auth = null;
let createProject;
let listProjects;
let getProject;
let updateProject;
let getUserProfile;
let likeProject;
let getComments;
let createComment;

globalThis.draftPublishTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.draftPublishTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.draftPublishTest.getAuthUser",
      "@/lib/validators": new URL("../src/lib/validators.ts", import.meta.url).href,
      "@/lib/uploads": new URL("../src/lib/uploads.ts", import.meta.url).href,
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
  globalThis.draftPublishTest.prisma = prisma;

  ({ GET: listProjects, POST: createProject } = await import("../src/app/api/projects/route.ts"));
  ({ GET: getProject, PATCH: updateProject } = await import("../src/app/api/projects/[id]/route.ts"));
  ({ GET: getUserProfile } = await import("../src/app/api/users/[id]/route.ts"));
  ({ POST: likeProject } = await import("../src/app/api/projects/[id]/like/route.ts"));
  ({ GET: getComments, POST: createComment } = await import("../src/app/api/projects/[id]/comments/route.ts"));

  await prisma.user.createMany({
    data: [
      { id: "owner", name: "Owner", email: "owner@example.test", password: "hash" },
      { id: "visitor", name: "Visitor", email: "visitor@example.test", password: "hash" },
    ],
  });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });
const jsonReq = (url, method, body) =>
  new Request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

let draftId;

test("authenticated user can create a DRAFT without publication-only fields and edit it without data loss", async () => {
  auth = { sub: "owner" };
  const createRes = await createProject(
    jsonReq("http://localhost/api/projects", "POST", {
      title: "Taslak Seramik",
      description: "Henüz tamamlanmamış el yapımı seramik projesi",
      category: "ceramics-clay",
      status: "DRAFT",
      tools: [{ name: "Merdane" }],
      steps: [{ order: 1, title: "Hazırlık", description: "Kili yoğurun", imageUrl: "" }],
      estimatedDuration: 60,
      difficulty: "easy",
    })
  );
  assert.equal(createRes.status, 201);
  const created = (await createRes.json()).project;
  draftId = created.id;

  assert.equal(created.status, "DRAFT");
  assert.deepEqual(JSON.parse(created.mediaUrls), []);
  assert.deepEqual(created.materials, []);
  assert.equal(created.tools[0].name, "Merdane");
  assert.equal(created.steps[0].title, "Hazırlık");
  assert.equal(created.estimatedDuration, 60);
  assert.equal(created.difficulty, "easy");

  const editRes = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", {
      title: "Taslak Seramik v2",
      description: "Güncellenmiş taslak açıklaması en az on karakter",
      category: "ceramics-clay",
      mediaUrls: [],
      materials: [],
      tools: [{ name: "Merdane" }, { name: "Sünger" }],
      steps: [{ order: 1, title: "Hazırlık", description: "Kili yoğurun", imageUrl: "" }],
      estimatedDuration: 75,
      difficulty: "medium",
    }),
    params(draftId)
  );
  assert.equal(editRes.status, 200);
  const edited = (await editRes.json()).project;
  assert.equal(edited.status, "DRAFT");
  assert.equal(edited.title, "Taslak Seramik v2");
  assert.equal(edited.tools.length, 2);
  assert.equal(edited.steps.length, 1);
  assert.equal(edited.estimatedDuration, 75);
  assert.equal(edited.difficulty, "medium");
});

test("drafts are hidden from discovery, non-owner/guest profiles, and direct public detail, but visible to owner", async () => {
  // Discovery excludes draft for guest and owner
  for (const session of [null, { sub: "visitor" }, { sub: "owner" }]) {
    auth = session;
    const listRes = await listProjects(new Request("http://localhost/api/projects"));
    assert.equal(listRes.status, 200);
    const { projects } = await listRes.json();
    assert.equal(projects.some((p) => p.id === draftId), false);
  }

  // Direct project detail & comments & likes reject guest and non-owner with 404
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    assert.equal((await getProject(new Request(`http://localhost/api/projects/${draftId}`), params(draftId))).status, 404);
    assert.equal((await getComments(new Request(`http://localhost/api/projects/${draftId}/comments`), params(draftId))).status, 404);
  }

  auth = { sub: "visitor" };
  assert.equal((await likeProject(new Request(`http://localhost/api/projects/${draftId}/like`, { method: "POST" }), params(draftId))).status, 404);
  assert.equal(
    (await createComment(jsonReq(`http://localhost/api/projects/${draftId}/comments`, "POST", { content: "Merhaba" }), params(draftId))).status,
    404
  );

  // Guest and visitor profile responses hide drafts
  for (const session of [null, { sub: "visitor" }]) {
    auth = session;
    const profileRes = await getUserProfile(new Request("http://localhost/api/users/owner"), params("owner"));
    assert.equal(profileRes.status, 200);
    const { user } = await profileRes.json();
    assert.equal(user.projects.some((p) => p.id === draftId), false);
    assert.equal("drafts" in user, false);
  }

  // Owner sees draft in direct detail and in own profile's drafts list (not published projects)
  auth = { sub: "owner" };
  const ownerDetail = await getProject(new Request(`http://localhost/api/projects/${draftId}`), params(draftId));
  assert.equal(ownerDetail.status, 200);
  assert.equal(ownerDetail.headers.get("cache-control"), "private, no-store");
  assert.equal((await ownerDetail.json()).project.status, "DRAFT");

  const ownerProfile = await getUserProfile(new Request("http://localhost/api/users/owner"), params("owner"));
  assert.equal(ownerProfile.status, 200);
  const { user: ownerUser } = await ownerProfile.json();
  assert.equal(ownerUser.projects.some((p) => p.id === draftId), false);
  assert.deepEqual(ownerUser.drafts.map((d) => d.id), [draftId]);
});

test("authorization and invalid state transitions reject without partial mutation", async () => {
  // Unauthenticated
  auth = null;
  assert.equal(
    (await updateProject(jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "PUBLISHED" }), params(draftId))).status,
    401
  );

  // Non-owner
  auth = { sub: "visitor" };
  assert.equal(
    (await updateProject(jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "DRAFT" }), params(draftId))).status,
    403
  );

  // Invalid status transition on owner
  auth = { sub: "owner" };
  const invalidStatusOnly = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "ARCHIVED" }),
    params(draftId)
  );
  assert.equal(invalidStatusOnly.status, 400);

  const invalidFullWithBadStatus = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", {
      title: "Should not persist",
      description: "Should not persist either",
      category: "pottery",
      mediaUrls: ["https://example.test/cover.jpg"],
      materials: [{ name: "Kil", quantity: "1" }],
      status: "ARCHIVED",
    }),
    params(draftId)
  );
  assert.equal(invalidFullWithBadStatus.status, 400);

  const persisted = await prisma.craftProject.findUnique({ where: { id: draftId }, include: { tools: true } });
  assert.equal(persisted.status, "DRAFT");
  assert.equal(persisted.title, "Taslak Seramik v2");
  assert.equal(persisted.tools.length, 2);
});

test("invalid publication attempt returns 400 and leaves draft unchanged; valid draft can be published and unpublished", async () => {
  auth = { sub: "owner" };

  // Status-only publish fails when cover image & materials are missing
  const invalidPublishStatusOnly = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "PUBLISHED" }),
    params(draftId)
  );
  assert.equal(invalidPublishStatusOnly.status, 400);
  const errBody = await invalidPublishStatusOnly.json();
  assert.ok(errBody.error.mediaUrls);
  assert.ok(errBody.error.materials);

  // Full-payload publish fails when materials are missing
  const invalidPublishFull = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", {
      title: "Must Not Publish",
      description: "Must not mutate draft on failed publish",
      category: "ceramics-clay",
      mediaUrls: ["https://example.test/cover.jpg"],
      materials: [],
      status: "PUBLISHED",
    }),
    params(draftId)
  );
  assert.equal(invalidPublishFull.status, 400);

  const stillDraft = await prisma.craftProject.findUnique({ where: { id: draftId } });
  assert.equal(stillDraft.status, "DRAFT");
  assert.equal(stillDraft.title, "Taslak Seramik v2");

  // Add publication fields and publish
  const publishRes = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", {
      title: "Yayınlanan Seramik",
      description: "Artık yayınlanmaya hazır seramik projesi",
      category: "ceramics-clay",
      mediaUrls: ["https://example.test/cover.jpg"],
      materials: [{ name: "Seramik Kili", quantity: "2", unit: "kg" }],
      tools: [{ name: "Merdane" }],
      steps: [{ order: 1, title: "Hazırlık", description: "Kili yoğurun", imageUrl: "" }],
      status: "PUBLISHED",
    }),
    params(draftId)
  );
  assert.equal(publishRes.status, 200);
  const published = (await publishRes.json()).project;
  assert.equal(published.status, "PUBLISHED");

  // Now visible in discovery, guest detail, and public profile
  auth = null;
  const discoveryAfterPublish = await (await listProjects(new Request("http://localhost/api/projects"))).json();
  assert.equal(discoveryAfterPublish.projects.some((p) => p.id === draftId), true);
  assert.equal((await getProject(new Request(`http://localhost/api/projects/${draftId}`), params(draftId))).status, 200);
  const publicProfileAfterPublish = await (await getUserProfile(new Request("http://localhost/api/users/owner"), params("owner"))).json();
  assert.equal(publicProfileAfterPublish.user.projects.some((p) => p.id === draftId), true);

  // Non-owner cannot unpublish
  auth = { sub: "visitor" };
  assert.equal(
    (await updateProject(jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "DRAFT" }), params(draftId))).status,
    403
  );

  // Owner unpublishes back to DRAFT
  auth = { sub: "owner" };
  const unpublishRes = await updateProject(
    jsonReq(`http://localhost/api/projects/${draftId}`, "PATCH", { status: "DRAFT" }),
    params(draftId)
  );
  assert.equal(unpublishRes.status, 200);
  assert.equal((await unpublishRes.json()).project.status, "DRAFT");

  // Consistent across discovery, public detail, and owner/guest profiles
  auth = null;
  const discoveryAfterUnpublish = await (await listProjects(new Request("http://localhost/api/projects"))).json();
  assert.equal(discoveryAfterUnpublish.projects.some((p) => p.id === draftId), false);
  assert.equal((await getProject(new Request(`http://localhost/api/projects/${draftId}`), params(draftId))).status, 404);
  const guestProfileAfterUnpublish = await (await getUserProfile(new Request("http://localhost/api/users/owner"), params("owner"))).json();
  assert.equal(guestProfileAfterUnpublish.user.projects.some((p) => p.id === draftId), false);

  auth = { sub: "owner" };
  const ownerProfileAfterUnpublish = await (await getUserProfile(new Request("http://localhost/api/users/owner"), params("owner"))).json();
  assert.equal(ownerProfileAfterUnpublish.user.projects.some((p) => p.id === draftId), false);
  assert.deepEqual(ownerProfileAfterUnpublish.user.drafts.map((d) => d.id), [draftId]);
});

test("UI components provide accessible Turkish draft/publish/unpublish controls and confirmation warning", async () => {
  const [formSrc, detailSrc, editSrc, profileSrc, dialogSrc] = await Promise.all([
    readFile(new URL("../src/components/project/ProjectForm.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/projects/[id]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/projects/[id]/edit/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/profile/[id]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/ui/ConfirmDialog.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(formSrc, /Taslak olarak kaydet/);
  assert.match(formSrc, /Yayından kaldır/);
  assert.match(formSrc, /aria-busy=\{submittingAction === "DRAFT"\}/);
  assert.match(formSrc, /aria-busy=\{submittingAction === "PUBLISHED"\}/);
  assert.match(formSrc, /<ConfirmDialog/);

  assert.match(detailSrc, /Yayınla/);
  assert.match(detailSrc, /Yayından kaldır/);
  assert.match(detailSrc, /Taslak/);
  assert.match(detailSrc, /<ConfirmDialog/);
  assert.match(detailSrc, /role="status"/);
  assert.match(detailSrc, /role="alert"/);

  assert.match(editSrc, /submitLabel=\{projectStatus === "PUBLISHED" \? "Değişiklikleri Kaydet" : "Yayınla"\}/);

  assert.match(profileSrc, /<section aria-labelledby="profile-drafts-heading"/);
  assert.match(profileSrc, />Taslaklar<\/h2>/);

  assert.match(dialogSrc, /role="alertdialog"/);
  assert.match(dialogSrc, /aria-modal="true"/);
  assert.match(dialogSrc, /Escape/);
});
