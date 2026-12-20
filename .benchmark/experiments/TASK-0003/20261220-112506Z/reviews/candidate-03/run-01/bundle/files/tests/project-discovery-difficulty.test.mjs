import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const projectCardSource = fs.readFileSync("src/components/project/ProjectCard.tsx", "utf8");
const homePageSource = fs.readFileSync("src/app/page.tsx", "utf8");

test("difficulty labels map easy/medium/hard to Kolay/Orta/Zor on project cards", () => {
  assert.match(projectCardSource, /easy:\s*"Kolay"/);
  assert.match(projectCardSource, /medium:\s*"Orta"/);
  assert.match(projectCardSource, /hard:\s*"Zor"/);
});

test("project cards omit difficulty label when difficulty is null, empty, or unsupported", () => {
  assert.match(projectCardSource, /if \(!difficulty\) return null;/);
  assert.match(projectCardSource, /return DIFFICULTY_LABELS\[difficulty\] \?\? null;/);
  assert.match(projectCardSource, /\{difficultyLabel && \(/);
});

test("difficulty filtering is combined with existing category filter and sort", () => {
  assert.match(homePageSource, /filter\(\(project\) => !category \|\| getCategoryValue\(project\.category\) === category\)/);
  assert.match(homePageSource, /filter\(\(project\) => !difficulty \|\| project\.difficulty === difficulty\)/);
  assert.match(homePageSource, /sort\(\(a, b\) => sort === "popular" \? b\._count\.likes - a\._count\.likes : 0\)/);
});

test("clearing filters resets difficulty and project cards still link to /projects/<id>", () => {
  assert.match(homePageSource, /setDifficulty\(""\)/);
  assert.match(projectCardSource, /href=\{`\/projects\/\$\{project\.id\}`\}/);
});
