import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { PrismaClient } from "@prisma/client";
import { filterDiscoveryProjects, getDifficultyLabel } from "../src/lib/utils.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const prismaCli = fileURLToPath(new URL("../node_modules/prisma/build/index.js", import.meta.url));
const directory = await mkdtemp(join(tmpdir(), "elce-difficulty-test-"));
let prisma;
let listProjects;

globalThis.difficultyTest = { getAuthUser: async () => null };
registerHooks({
  resolve(specifier, context, nextResolve) {
    const mocks = {
      "next/server": "next/server.js",
      "@/lib/prisma": "data:text/javascript,export const prisma = globalThis.difficultyTest.prisma",
      "@/lib/auth": "data:text/javascript,export const getAuthUser = globalThis.difficultyTest.getAuthUser",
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
  globalThis.difficultyTest.prisma = prisma;
  ({ GET: listProjects } = await import("../src/app/api/projects/route.ts"));

  await prisma.user.create({
    data: { id: "crafter", name: "Crafter", email: "crafter@example.test", password: "hash" },
  });

  await prisma.craftProject.createMany({
    data: [
      {
        id: "p-easy",
        title: "Kil Kase",
        description: "Basit bir kil kase",
        category: "ceramics-clay",
        difficulty: "easy",
        status: "PUBLISHED",
        authorId: "crafter",
      },
      {
        id: "p-medium",
        title: "Orta Kil Vazo",
        description: "Orta seviye seramik vazo",
        category: "ceramics-clay",
        difficulty: "medium",
        status: "PUBLISHED",
        authorId: "crafter",
      },
      {
        id: "p-hard",
        title: "Zor Ahşap Oyma",
        description: "Detaylı ahşap kaşık",
        category: "wood-carving-carpentry",
        difficulty: "hard",
        status: "PUBLISHED",
        authorId: "crafter",
      },
      {
        id: "p-none",
        title: "Belirsiz Kil Tabak",
        description: "Zorluk bilgisi olmayan proje",
        category: "ceramics-clay",
        difficulty: null,
        status: "PUBLISHED",
        authorId: "crafter",
      },
      {
        id: "p-draft",
        title: "Taslak Kil Kupa",
        description: "Yayınlanmamış taslak",
        category: "ceramics-clay",
        difficulty: "easy",
        status: "DRAFT",
        authorId: "crafter",
      },
    ],
  });
});

after(async () => {
  await prisma?.$disconnect();
  await rm(directory, { recursive: true, force: true });
});

test("getDifficultyLabel maps easy, medium, and hard to Turkish labels and omits absent or unsupported values", () => {
  assert.equal(getDifficultyLabel("easy"), "Kolay");
  assert.equal(getDifficultyLabel("medium"), "Orta");
  assert.equal(getDifficultyLabel("hard"), "Zor");

  assert.equal(getDifficultyLabel(null), null);
  assert.equal(getDifficultyLabel(undefined), null);
  assert.equal(getDifficultyLabel(""), null);
  assert.equal(getDifficultyLabel("expert"), null);
  assert.equal(getDifficultyLabel("toString"), null);
});

test("ProjectCard renders mapped difficulty label conditionally and preserves project detail links", async () => {
  const source = await readFile(resolve(root, "src/components/project/ProjectCard.tsx"), "utf8");
  assert.match(source, /const difficultyLabel = getDifficultyLabel\(project\.difficulty\);/);
  assert.match(source, /\{difficultyLabel && \(/);
  assert.match(source, /<Link href=\{`\/projects\/\$\{project\.id\}`\}[^>]*aria-label=/);
  assert.match(source, /<Link href=\{`\/projects\/\$\{project\.id\}`\} className="block hover:text-primary-hover">/);
});

test("filterDiscoveryProjects filters by difficulty, combines with category and sort, and restores unfiltered results when cleared", () => {
  const sample = [
    { id: "1", category: "ceramics-clay", difficulty: "easy", _count: { likes: 2 } },
    { id: "2", category: "pottery", difficulty: "medium", _count: { likes: 10 } },
    { id: "3", category: "ceramics-clay", difficulty: "medium", _count: { likes: 5 } },
    { id: "4", category: "yarn-knitting", difficulty: "hard", _count: { likes: 8 } },
    { id: "5", category: "ceramics-clay", difficulty: null, _count: { likes: 1 } },
  ];

  assert.deepEqual(
    filterDiscoveryProjects(sample, { difficulty: "easy" }).map((p) => p.id),
    ["1"],
  );

  assert.deepEqual(
    filterDiscoveryProjects(sample, {
      category: "ceramics-clay",
      difficulty: "medium",
      sort: "popular",
    }).map((p) => p.id),
    ["2", "3"],
  );

  assert.deepEqual(
    filterDiscoveryProjects(sample, { difficulty: "" }).map((p) => p.id),
    ["1", "2", "3", "4", "5"],
  );
});

test("HomePage wires difficulty filter controls, clear-all reset, and discovery filtering", async () => {
  const source = await readFile(resolve(root, "src/app/page.tsx"), "utf8");
  assert.match(source, /const \[difficulty, setDifficulty\] = useState\(""\);/);
  assert.match(source, /filterDiscoveryProjects\(projects, \{ category, difficulty, sort \}\)/);
  assert.match(source, /aria-label="Zorluk filtreleri"/);
  assert.match(source, /\[\{ value: "", label: "Tümü" \}, \.\.\.DIFFICULTIES\]\.map/);
  assert.match(source, /setCategory\(""\); setDifficulty\(""\); setSearch\(""\); setQuery\(""\);/);
});

test("GET /api/projects filters published projects by difficulty and combines with keyword and category", async () => {
  const list = async (query = "") =>
    (await (await listProjects(new Request(`http://localhost/api/projects${query}`))).json()).projects;

  const all = await list();
  assert.deepEqual(all.map((p) => p.id).sort(), ["p-easy", "p-hard", "p-medium", "p-none"]);

  assert.deepEqual((await list("?difficulty=easy")).map((p) => p.id), ["p-easy"]);
  assert.deepEqual((await list("?difficulty=medium")).map((p) => p.id), ["p-medium"]);
  assert.deepEqual((await list("?difficulty=hard")).map((p) => p.id), ["p-hard"]);
  assert.deepEqual((await list("?difficulty=unknown")).map((p) => p.id), []);

  assert.deepEqual(
    (await list("?q=Kil&category=ceramics-clay&difficulty=medium")).map((p) => p.id),
    ["p-medium"],
  );

  // Clearing difficulty restores unfiltered published results
  assert.deepEqual(
    (await list("?q=Kil&category=ceramics-clay")).map((p) => p.id).sort(),
    ["p-easy", "p-medium", "p-none"],
  );
});
