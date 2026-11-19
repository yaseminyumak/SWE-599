import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const validators = new URL("../src/lib/validators.ts", import.meta.url).href;
const uploads = new URL("../src/lib/uploads.ts", import.meta.url).href;
const directory = await mkdtemp(join(tmpdir(), "elce-profile-test-"));
let prisma;
let auth = null;
let GET;
let PATCH;
let follow;
let unfollow;
let upload;
let getUpload;
const originalDirectory = process.cwd();

globalThis.profileTest = { getAuthUser: async () => auth };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.profileTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.profileTest.getAuthUser",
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
  globalThis.profileTest.prisma = prisma;
  ({ GET, PATCH } = await import("../src/app/api/users/[id]/route.ts"));
  ({ PUT: follow, DELETE: unfollow } = await import("../src/app/api/users/[id]/follow/route.ts"));
  ({ POST: upload } = await import("../src/app/api/uploads/route.ts"));
  ({ GET: getUpload } = await import("../src/app/api/uploads/[filename]/route.ts"));

  await prisma.user.createMany({ data: [
    { id: "owner", name: "Maker", username: "maker", email: "private@example.test", password: "hash", bio: "Merhaba" },
    { id: "visitor", name: "Visitor", email: "visitor@example.test", password: "hash" },
    { id: "other", name: "Other", email: "other@example.test", password: "hash" },
    { id: "empty", name: "Empty", email: "empty@example.test", password: "hash" },
  ] });
  await prisma.follow.createMany({ data: [
    { followerId: "visitor", followingId: "owner" },
    { followerId: "other", followingId: "owner" },
    { followerId: "owner", followingId: "visitor" },
  ] });
  await prisma.userInterest.createMany({ data: [
    { userId: "owner", category: "pottery" },
    { userId: "owner", category: "yarn-knitting" },
  ] });
  await prisma.craftProject.createMany({ data: [
    { id: "published", authorId: "owner", title: "Published", description: "Published project", category: "pottery" },
    { id: "draft", authorId: "owner", title: "Draft", description: "Private draft", category: "pottery", status: "DRAFT" },
  ] });
  process.chdir(directory);
});

after(async () => {
  await prisma?.$disconnect();
  process.chdir(originalDirectory);
  await rm(directory, { recursive: true, force: true });
});

const params = (id) => ({ params: Promise.resolve({ id }) });

test("public profile excludes private fields and drafts while showing interests and follow counts", async () => {
  const response = await GET(new Request("http://localhost/api/users/owner"), params("owner"));
  assert.equal(response.status, 200);
  const { user } = await response.json();
  assert.equal(user.username, "maker");
  assert.equal(user.bio, "Merhaba");
  assert.equal(user.avatarUrl, null);
  assert.equal(user.isFollowing, false);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal("email" in user, false);
  assert.equal("password" in user, false);
  assert.deepEqual(user.interests, [{ category: "pottery" }, { category: "yarn-knitting" }]);
  assert.deepEqual(user._count, { followers: 2, following: 1 });
  assert.deepEqual(user.projects.map((project) => project.id), ["published"]);
  assert.deepEqual(user.projects[0]._count, { likes: 0, comments: 0 });
});

test("follow actions reject guests, self-following, and missing accounts", async () => {
  const request = new Request("http://localhost/api/users/empty/follow");
  auth = null;
  assert.equal((await follow(request, params("empty"))).status, 401);
  assert.equal((await unfollow(request, params("empty"))).status, 401);
  auth = { sub: "visitor" };
  assert.equal((await follow(request, params("visitor"))).status, 400);
  assert.equal((await unfollow(request, params("visitor"))).status, 400);
  assert.equal((await follow(request, params("missing"))).status, 404);
  assert.equal((await unfollow(request, params("missing"))).status, 404);
  auth = { sub: "deleted-user" };
  assert.equal((await follow(request, params("empty"))).status, 401);
  assert.equal((await unfollow(request, params("empty"))).status, 401);
  assert.equal(await prisma.follow.count({ where: { followingId: "empty" } }), 0);
});

test("following and unfollowing are idempotent and update both profile counts", async () => {
  auth = { sub: "visitor" };
  const request = new Request("http://localhost/api/users/empty/follow");
  const profile = async (id) => (await (await GET(request, params(id))).json()).user;
  assert.equal((await profile("empty")).isFollowing, false);
  assert.equal((await profile("owner")).isFollowing, true);

  const responses = await Promise.all([
    follow(request, params("empty")),
    follow(request, params("empty")),
  ]);
  for (const response of responses) {
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { isFollowing: true, followerCount: 1 });
  }
  assert.equal((await profile("empty")).isFollowing, true);
  assert.equal((await profile("empty"))._count.followers, 1);
  assert.equal((await profile("visitor"))._count.following, 2);

  for (let i = 0; i < 2; i++) {
    const response = await unfollow(request, params("empty"));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { isFollowing: false, followerCount: 0 });
  }
  assert.equal((await profile("empty")).isFollowing, false);
  assert.equal((await profile("empty"))._count.followers, 0);
  assert.equal((await profile("visitor"))._count.following, 1);
  auth = null;
  assert.equal((await profile("owner")).isFollowing, false);
});

test("profile returns empty collections and zero counts, or 404 for a missing user", async () => {
  const response = await GET(new Request("http://localhost/api/users/empty"), params("empty"));
  const { user } = await response.json();
  assert.deepEqual(user.interests, []);
  assert.deepEqual(user.projects, []);
  assert.deepEqual(user._count, { followers: 0, following: 0 });
  const missing = await GET(new Request("http://localhost/api/users/missing"), params("missing"));
  assert.equal(missing.status, 404);
});

test("biography editing remains restricted to the profile owner", async () => {
  const request = () => new Request("http://localhost/api/users/owner", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bio: "Updated biography" }),
  });
  auth = null;
  assert.equal((await PATCH(request(), params("owner"))).status, 401);
  auth = { sub: "visitor" };
  assert.equal((await PATCH(request(), params("owner"))).status, 403);
  auth = { sub: "owner" };
  assert.equal((await PATCH(request(), params("owner"))).status, 200);
  const { user } = await (await GET(request(), params("owner"))).json();
  assert.equal(user.bio, "Updated biography");
});

test("avatar uploads can only update the owner's profile and must refer to an existing upload", async () => {
  const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: "#d49a9b" } }).png().toBuffer();
  const uploadRequest = () => new Request("http://localhost/api/uploads", {
    method: "POST", headers: { "Content-Type": "image/png" }, body: image,
  });
  const updateRequest = (avatarUrl) => new Request("http://localhost/api/users/owner", {
    method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ avatarUrl }),
  });

  auth = null;
  assert.equal((await upload(uploadRequest())).status, 401);
  assert.equal((await PATCH(updateRequest("/api/uploads/00000000-0000-4000-8000-000000000000.webp"), params("owner"))).status, 401);
  auth = { sub: "owner" };
  assert.equal((await upload(new Request("http://localhost/api/uploads", {
    method: "POST", headers: { "Content-Type": "text/plain" }, body: "not an image",
  }))).status, 415);
  assert.equal((await upload(new Request("http://localhost/api/uploads", {
    method: "POST", headers: { "Content-Type": "image/png", "Content-Length": "10485761" }, body: image,
  }))).status, 413);
  const uploaded = await upload(uploadRequest());
  assert.equal(uploaded.status, 201);
  const { url } = await uploaded.json();
  auth = { sub: "visitor" };
  assert.equal((await PATCH(updateRequest(url), params("owner"))).status, 403);
  auth = { sub: "owner" };
  assert.equal((await PATCH(updateRequest("https://example.test/avatar.png"), params("owner"))).status, 400);
  assert.equal((await PATCH(updateRequest("/api/uploads/00000000-0000-4000-8000-000000000000.webp"), params("owner"))).status, 400);
  const saved = await PATCH(updateRequest(url), params("owner"));
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).user.avatarUrl, url);
  const storedImage = await getUpload(new Request(`http://localhost${url}`), {
    params: Promise.resolve({ filename: url.split("/").at(-1) }),
  });
  assert.equal(storedImage.status, 200);
  assert.equal(storedImage.headers.get("content-type"), "image/webp");
  assert.equal((await (await GET(new Request("http://localhost/api/users/owner"), params("owner"))).json()).user.avatarUrl, url);

  const replacement = await (await upload(uploadRequest())).json();
  assert.notEqual(replacement.url, url);
  assert.equal((await PATCH(updateRequest(replacement.url), params("owner"))).status, 200);
  const { user } = await (await GET(new Request("http://localhost/api/users/owner"), params("owner"))).json();
  assert.equal(user.avatarUrl, replacement.url);
  assert.equal(user.bio, "Updated biography");
});
