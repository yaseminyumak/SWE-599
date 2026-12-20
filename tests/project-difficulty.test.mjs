import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { filterByDifficulty, getDifficultyLabel } from "../src/lib/difficulty.ts";

test("difficulty values map to Turkish labels and others are omitted", () => {
  assert.equal(getDifficultyLabel("easy"), "Kolay");
  assert.equal(getDifficultyLabel("medium"), "Orta");
  assert.equal(getDifficultyLabel("hard"), "Zor");
  for (const value of [null, undefined, "", "expert"]) assert.equal(getDifficultyLabel(value), null);
});

const projects = [
  { id: "a", category: "ceramics-clay", title: "Kase", difficulty: "easy", likes: 1 },
  { id: "b", category: "ceramics-clay", title: "Vazo", difficulty: "hard", likes: 5 },
  { id: "c", category: "yarn-knitting", title: "Atkı", difficulty: "easy", likes: 9 },
  { id: "d", category: "ceramics-clay", title: "Tabak", difficulty: null, likes: 3 },
];

test("difficulty filter composes with category and sort, and clearing restores results", () => {
  assert.deepEqual(filterByDifficulty(projects, "easy").map((p) => p.id), ["a", "c"]);
  const combined = filterByDifficulty(projects, "easy")
    .filter((p) => p.category === "ceramics-clay")
    .sort((x, y) => y.likes - x.likes);
  assert.deepEqual(combined.map((p) => p.id), ["a"]);
  const sorted = filterByDifficulty(projects, "easy").sort((x, y) => y.likes - x.likes);
  assert.deepEqual(sorted.map((p) => p.id), ["c", "a"]);
  assert.equal(filterByDifficulty(projects, ""), projects);
});

test("keyword search API keeps returning difficulty and the card links to the detail page", async () => {
  const card = await readFile(new URL("../src/components/project/ProjectCard.tsx", import.meta.url), "utf8");
  assert.match(card, /href=\{`\/projects\/\$\{project\.id\}`\}/);
  assert.match(card, /getDifficultyLabel\(project\.difficulty\)/);
  const page = await readFile(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(page, /filterByDifficulty\(projects, difficulty\)/);
});
