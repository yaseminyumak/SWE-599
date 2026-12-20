import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { DIFFICULTIES, filterProjects, getDifficultyLabel } from "../src/lib/utils.ts";

const project = (id, category, difficulty, likes, title = id) => ({ id, title, category, difficulty, _count: { likes } });
const projects = [
  project("a", "ceramics-clay", "easy", 1, "Kil kase"),
  project("b", "ceramics-clay", "hard", 5, "Kil vazo"),
  project("c", "pottery", "easy", 9, "Kil tabak"),
  project("d", "yarn-knitting", "easy", 3, "Atkı"),
  project("e", "ceramics-clay", null, 7, "Kil fincan"),
];

test("difficulty values map to Turkish labels", () => {
  assert.equal(getDifficultyLabel("easy"), "Kolay");
  assert.equal(getDifficultyLabel("medium"), "Orta");
  assert.equal(getDifficultyLabel("hard"), "Zor");
  assert.deepEqual(DIFFICULTIES.map((d) => d.value), ["easy", "medium", "hard"]);
});

test("absent, empty or unsupported difficulty omits the label", () => {
  for (const value of [null, undefined, "", "expert", "Easy"]) assert.equal(getDifficultyLabel(value), null);
});

test("difficulty filter returns only matching projects", () => {
  assert.deepEqual(filterProjects(projects, { difficulty: "hard" }).map((p) => p.id), ["b"]);
  assert.deepEqual(filterProjects(projects, { difficulty: "medium" }), []);
});

test("difficulty filter combines with category, keyword results and sort", () => {
  // Keyword search is applied server-side; simulate its result set.
  const keywordResults = projects.filter((p) => p.title.includes("Kil"));
  assert.deepEqual(
    filterProjects(keywordResults, { category: "ceramics-clay", difficulty: "easy", sort: "popular" }).map((p) => p.id),
    ["c", "a"],
  );
  assert.deepEqual(filterProjects(keywordResults, { category: "ceramics-clay", difficulty: "easy", sort: "recent" }).map((p) => p.id), ["a", "c"]);
});

test("clearing difficulty filter restores unfiltered results", () => {
  const filtered = filterProjects(projects, { difficulty: "easy" });
  assert.equal(filtered.length, 3);
  assert.deepEqual(filterProjects(projects, { difficulty: "" }).map((p) => p.id), projects.map((p) => p.id));
});

test("project card renders difficulty label and keeps detail links", async () => {
  const source = await readFile(resolve(process.cwd(), "src/components/project/ProjectCard.tsx"), "utf8");
  assert.match(source, /getDifficultyLabel\(project\.difficulty\)/);
  assert.match(source, /\{difficultyLabel && \(/);
  assert.equal(source.match(/href=\{`\/projects\/\$\{project\.id\}`\}/g)?.length, 2);
});

test("home page wires difficulty filter and clearing", async () => {
  const source = await readFile(resolve(process.cwd(), "src/app/page.tsx"), "utf8");
  assert.match(source, /filterProjects\(projects, \{ category, difficulty, sort \}\)/);
  assert.match(source, /onClick=\{\(\) => setDifficulty\(item\.value\)\}/);
  assert.match(source, /setDifficulty\(""\)/);
});
