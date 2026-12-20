# TASK-0004 Benchmark Report (`20261220-124329Z`)

- **Task:** TASK-0004 — Save and View Saved Projects (Issue `#9`)
- **Frozen repo base commit:** `f89ca202bc043cd3318f7d6a290142d2a0c1e0ed`
- **Clean isolated base commit (`.benchmark/` excluded):** `179b1b44e954a84b1bdd190b89990336be014838`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Original scorecard version:** `1.10` (`712282a85682...`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). `candidate-03` used its 1 allowed corrective round (`iterations=1`), left uncommitted changes, and failed `node --test tests/*.test.mjs` due to a test-harness import issue, though its built application passed all live independent AC-1..AC-5 checks; per Scorecard v1.9+, acceptance criteria are the sole task-success gate while its test failure and uncommitted state are reflected in Quality scores and findings. `candidate-02`'s initial Quality session flagged workspace paths/timings in `tests-output.txt` and stopped without scoring; its bundle was sanitized and reviewed cleanly in a fresh blind session. AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary (v1.11)

Retrospective comparison on 2026-12-20. [All tasks](../../../results.md) · [Scorecard](scorecard-v1.11-2026-12-20.json). Only successful runs set the references. Fastest: 68.622 s (`candidate-01`). Lowest estimate: USD 0.159617300 (`candidate-01`).

| Rank | Candidate | Model | Task /35 | Quality /25 | Findings /15 | Time /10 | Cost /10 | Iter /5 | Total /100 |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-04` | gpt-6.1-terra | 35.00 | 22.50 | 12.00 | 2.17 | 7.28 | 5.00 | **83.94** |
| 2 | `candidate-01` | claude-sonnet-5.5 | 35.00 | 20.00 | 2.00 | 10.00 | 10.00 | 5.00 | **82.00** |
| 3 | `candidate-02` | claude-opus-5.5 | 35.00 | 17.50 | 11.00 | 5.76 | 3.39 | 5.00 | **77.65** |
| 4 | `candidate-05` | gemini-4-hydrogen | 35.00 | 20.00 | 11.00 | 3.00 | 3.19 | 5.00 | **77.18** |
| 5 | `candidate-03` | gpt-5.3-codex | 35.00 | 17.50 | 0.00 | 8.60 | 6.21 | 3.50 | **70.81** |

The original owner selection `candidate-05` differs from the v1.11 winner `candidate-04` (83.94/100). Totals use unrounded components.

## Original weighted scores (v1.10)

| Rank | Candidate | Model | AC-1..5 | Tests | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass×5 | pass | 35.00 | 22.50 | 12.00 | 3.25 | 10.00 | 316.37 | 0 | **82.75** |
| 2 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass×5 | pass | 35.00 | 17.50 | 11.00 | 8.64 | 10.00 | 119.08 | 0 | **82.14** |
| 3 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass×5 | pass | 35.00 | 20.00 | 2.00 | 15.00 | 10.00 | 68.62 | 0 | **82.00** |
| 4 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass×5 | pass | 35.00 | 20.00 | 11.00 | 4.49 | 10.00 | 229.04 | 0 | **80.49** |
| 5 | `candidate-03` | `github-copilot/gpt-5.3-codex` | pass×5 | FAIL | 35.00 | 17.50 | 0.00 | 12.90 | 7.00 | 79.78 | 0 | **72.40** |

## Coding token usage and estimated cost

Coding totals include corrections. Estimated cost contributes up to 10 points in v1.11. OpenCode cost estimates have not been verified against GitHub Copilot bills. [Method and all runs](../../../coding-tokens.md).

| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `candidate-01` · claude-sonnet-5.5 | 16 | 212,128 | 27,261 | 239,405 | 6,822 | 200 | 0.159617 |
| `candidate-02` · claude-opus-5.5 | 26 | 442,627 | 31,903 | 474,556 | 10,259 | 869 | 0.470704 |
| `candidate-03` · gpt-5.3-codex | 39,634 | 621,824 | 0 | 661,458 | 5,642 | 0 | 0.257167 |
| `candidate-04` · gpt-6.1-terra | 105 | 1,466,277 | 54,697 | 1,521,079 | 11,833 | 3,686 | 0.219385 |
| `candidate-05` · gemini-4-hydrogen | 104,100 | 1,481,705 | 0 | 1,585,805 | 17,382 | 13,777 | 0.500970 |

## AI Quality Findings (Reported Severity, New-Code Scope)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`) — Quality decision: `changes_required`
- **[medium]** `src/app/profile/[id]/page.tsx` — Published-project cards on profiles omit savedByMe, so their SaveButton initializes to unsaved regardless of the current user's persisted state.
- **[medium]** `src/app/profile/[id]/page.tsx` — Successfully unsaving a project from Kaydedilenler does not remove it from the saved-project list or trigger a profile refresh.
- **[medium]** `src/components/project/SaveButton.tsx` — The visible error message is conditionally added below the button without a reserved error region.
- **[low]** `src/components/project/SaveButton.tsx` — Loading is represented only by an aria-hidden spinner and disabled state, with no aria-busy or live loading message.
- **[medium]** `tests/saved-projects.test.mjs` — The added focused tests assert regular expressions against source files instead of exercising runtime behavior.

### `candidate-02` (`github-copilot/claude-opus-5.5`) — Quality decision: `changes_required`
- **[medium]** `src/app/profile/[id]/page.tsx` — The Kaydedilenler collection is not updated after save or unsave actions. ProjectCard changes only its local saved boolean and provides no callback through which ProfilePage can add or remove the corresponding entry.
- **[low]** `tests/saved-projects.test.mjs` — Acceptance-focused tests inspect source code with regular expressions instead of exercising API, persistence, or rendered UI behavior.

### `candidate-03` (`github-copilot/gpt-5.3-codex`) — Quality decision: `changes_required`
- **[high]** `tests/saved-projects.test.mjs` — The custom resolver does not handle nested @/lib imports, so route imports fail in the test setup and all four new tests fail.
- **[medium]** `tests/saved-projects.test.mjs` — The non-owner privacy test parses a JSON response but expects savedProjects to exist as an own property with value undefined; JSON serialization omits undefined properties.
- **[medium]** `src/components/project/ProjectCard.tsx` — ProjectCard defaults saved to false when savedByMe is absent, and profile published-project cards omit that property.
- **[medium]** `src/app/profile/[id]/page.tsx` — Unsaving from a Kaydedilenler card updates only the card's internal state and does not remove the project from profile.savedProjects.
- **[low]** `src/components/project/ProjectCard.tsx` — The save-error message is conditionally inserted below the card footer without reserving space.

### `candidate-04` (`github-copilot/gpt-6.1-terra`) — Quality decision: `changes_required`
- **[medium]** `src/app/page.tsx` — Discovery cards can revert to a stale saved/unsaved display after local filtering unmounts and remounts them. The homepage does not update its projects collection after a successful save, while ProjectCard initializes a new SaveButton from the stale project.savedByMe value.

### `candidate-05` (`github-copilot/gemini-4-hydrogen`) — Quality decision: `changes_required`
- **[medium]** `src/components/project/ProjectCard.tsx` — A discovery card's confirmed saved state exists only in component-local state and is not written back to the discovery page's projects array. Client-side category or difficulty filtering can unmount the card and later remount it with its stale savedByMe prop.
- **[low]** `tests/saved-projects.test.mjs` — The card, detail, and profile UI test asserts source-code patterns rather than rendering components and exercising interactions.

## Human Selection & Integration Decision (original v1.10)

- **Weighted-score winner:** `candidate-04` (`github-copilot/gpt-6.1-terra`, `82.75/100`)
- **Human selection:** `candidate-05` (`github-copilot/gemini-4-hydrogen`, `run-01`) — matches weighted-score winner: `false` (weighted winner: `candidate-04`), selected by owner on `2026-12-20T13:46:13.592791+00:00`.
- **Owner UX ranking (reported separately from weighted score):** `candidate-05` > `candidate-02` > `candidate-01` > `candidate-04` > `candidate-03`.
- **Owner UX notes & selection rationale:** Independent of the weighted model scores, UX evaluation focused on save-control sizing and placement on cards, immediate list synchronization when unsaving from the profile, empty-state handling in 'Kaydedilenler', and unauthenticated feedback. candidate-05 was judged the strongest candidate: icon placement is clean, unsaving a project from the profile immediately removes it without a page reload, and when no projects are saved the 'Kaydedilenler' section remains visible with a 'Projeleri keşfet' navigation link. candidate-02 ranked second, but the 'Kaydedilenler' section disappears completely when there are no saved projects. In candidate-01, rendering extra 'Kaydet'/'Kaydedildi' text next to the save icon on cards is unnecessary, and the 'Kaydedilenler' section also disappears when empty. candidate-04 had the advantage over candidates 1, 2, and 3 of immediately removing unsaved projects from the profile without a page reload, but its save icon is larger than adjacent card icons and wraps onto a new line, and the 'Kaydedilenler' section disappears when empty. In candidate-03, attempting to save while logged out displays 'Kaydetme durumu güncellenemedi.' instead of redirecting or prompting to log in, making the cause unclear and presenting the error poorly from a UX standpoint. Owner UX ranking: candidate-05 > candidate-02 > candidate-01 > candidate-04 > candidate-03. Accordingly, candidate-05 was selected.
- **Integration status:** Approved and integrated on `main` (`420d005`).

## UI Screenshots (Independently Generated via Headless Chrome)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`)
![candidate-01 UI preview](runs/candidate-01/run-01/checks/ui-preview.png)
![candidate-01 Profile Saved Projects preview](runs/candidate-01/run-01/checks/ui-preview-profile.png)

### `candidate-02` (`github-copilot/claude-opus-5.5`)
![candidate-02 UI preview](runs/candidate-02/run-01/checks/ui-preview.png)
![candidate-02 Profile Saved Projects preview](runs/candidate-02/run-01/checks/ui-preview-profile.png)

### `candidate-03` (`github-copilot/gpt-5.3-codex`)
![candidate-03 UI preview](runs/candidate-03/run-01/checks/ui-preview.png)
![candidate-03 Profile Saved Projects preview](runs/candidate-03/run-01/checks/ui-preview-profile.png)

### `candidate-04` (`github-copilot/gpt-6.1-terra`)
![candidate-04 UI preview](runs/candidate-04/run-01/checks/ui-preview.png)
![candidate-04 Profile Saved Projects preview](runs/candidate-04/run-01/checks/ui-preview-profile.png)

### `candidate-05` (`github-copilot/gemini-4-hydrogen` — Owner Selected)
![candidate-05 UI preview](runs/candidate-05/run-01/checks/ui-preview.png)
![candidate-05 Profile Saved Projects preview](runs/candidate-05/run-01/checks/ui-preview-profile.png)
