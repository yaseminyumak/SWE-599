# TASK-0003 Benchmark Report (`20261220-112506Z`)

- **Task:** TASK-0003 — Show Difficulty on Project Cards (Issue `#8`)
- **Frozen repo base commit:** `f4922cd6b604cf6481dd9aeb718a3d4686f1c331`
- **Clean isolated base commit (`.benchmark/` excluded):** `be2338bfb4c9971495a33261aa15592c6587abfc`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Scorecard version:** `1.10` (`712282a85682...`)
- **Fastest verified Coding duration:** `53.97s` (`candidate-01`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary

| Rank | Candidate | Model | AC-1/2/3/4 | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass/pass/pass/pass | 35.00 | 25.00 | 14.00 | 15.00 | 10.00 | 53.97 | 0 | **99.00** |
| 2 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass/pass/pass/pass | 35.00 | 25.00 | 14.00 | 11.32 | 10.00 | 71.53 | 0 | **95.32** |
| 3 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass/pass/pass/pass | 35.00 | 25.00 | 14.00 | 5.85 | 10.00 | 138.49 | 0 | **89.85** |
| 4 | `candidate-03` | `github-copilot/gpt-5.3-codex` | pass/pass/pass/pass | 35.00 | 22.50 | 8.00 | 13.88 | 10.00 | 58.30 | 0 | **89.38** |
| 5 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass/pass/pass/pass | 35.00 | 22.50 | 15.00 | 5.45 | 10.00 | 148.66 | 0 | **87.95** |

## AI Quality Findings (Reported Severity, New-Code Scope)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`) — Quality decision: `accept`
- **[low]** `tests/project-difficulty.test.mjs` — The added tests primarily exercise pure helpers, while the test named for keyword-search API and card-link behavior only reads source files and matches regular expressions. It never calls the keyword-search API, verifies that its response contains difficulty, renders card label omission, or interacts with the difficulty-clearing controls.

### `candidate-02` (`github-copilot/claude-opus-5.5`) — Quality decision: `accept`
- **[low]** `tests/project-difficulty.test.mjs` — The UI tests rely on source-text regular expressions, and the keyword combination test simulates the server result set instead of exercising page behavior.

### `candidate-03` (`github-copilot/gpt-5.3-codex`) — Quality decision: `changes_required`
- **[medium]** `src/components/project/ProjectCard.tsx` — Unsupported difficulty values are looked up on a normal object without verifying an own property, so inherited Object.prototype names are not omitted.
- **[medium]** `tests/project-discovery-difficulty.test.mjs` — The required focused tests assert source-code patterns rather than executing the requested behavior.
- **[low]** `src/app/page.tsx` — A difficulty-only empty result still renders the 'İlk projeyi sen paylaş' call to action because its condition ignores difficulty.

### `candidate-04` (`github-copilot/gpt-6.1-terra`) — Quality decision: `accept`
- No new-code findings reported.

### `candidate-05` (`github-copilot/gemini-4-hydrogen`) — Quality decision: `accept`
- **[low]** `tests/project-difficulty-discovery.test.mjs` — The ProjectCard and HomePage tests assert source-code patterns instead of exercising rendered output and user interactions, making them brittle to harmless refactoring and capable of missing some UI regressions.

## Human Selection & Integration Decision

- **Weighted-score winner:** `candidate-01` (`github-copilot/claude-sonnet-5.5`, `99.00/100`)
- **Human selection:** `candidate-01` (`github-copilot/claude-sonnet-5.5`, `run-01`) — matches weighted-score winner: `true`, selected by owner on `2026-12-20T12:32:18.863813+00:00`.
- **Owner UX ranking (reported separately from weighted score):** `candidate-01` > `candidate-05` > `candidate-02` > `candidate-04` > `candidate-03`.
- **Owner UX notes & selection rationale:** Independent of the weighted model scores, UX evaluation focused on filter placement, visual distinctiveness of the difficulty label on project cards, layout stability, and card proportions. candidate-01 was judged the strongest candidate. candidate-05 was second, with the minor drawback of an unnecessary 'Zorluk:' label prefix before the filter buttons. In candidate-02, the difficulty level is hard to distinguish visually on the project card. In candidate-04, the dropdown filter placement on the page is acceptable, but the dropdown shifts position as filter selections change. In candidate-03, the filter is placed in an unrelated location with a misaligned arrow, and displaying the difficulty on an extra line below in the project card unnecessarily increases card height. Owner UX ranking: candidate-01 > candidate-05 > candidate-02 > candidate-04 > candidate-03. Accordingly, candidate-01 was selected.
- **Integration status:** Approved and integrated on `main` (`1f641c8`).

## UI Screenshots (Independently Generated via Playwright)

### `candidate-01` (`github-copilot/claude-sonnet-5.5` — Owner Selected)
![candidate-01 UI preview](runs/candidate-01/run-01/checks/ui-preview.png)

### `candidate-02` (`github-copilot/claude-opus-5.5`)
![candidate-02 UI preview](runs/candidate-02/run-01/checks/ui-preview.png)

### `candidate-03` (`github-copilot/gpt-5.3-codex`)
![candidate-03 UI preview](runs/candidate-03/run-01/checks/ui-preview.png)

### `candidate-04` (`github-copilot/gpt-6.1-terra`)
![candidate-04 UI preview](runs/candidate-04/run-01/checks/ui-preview.png)

### `candidate-05` (`github-copilot/gemini-4-hydrogen`)
![candidate-05 UI preview](runs/candidate-05/run-01/checks/ui-preview.png)
