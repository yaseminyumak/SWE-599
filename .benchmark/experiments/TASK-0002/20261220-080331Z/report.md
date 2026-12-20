# TASK-0002 Benchmark Report (`20261220-080331Z`)

- **Task:** TASK-0002 — Delete Own Comment (Issue `#7`)
- **Frozen repo base commit:** `6dc633fb62f951798abe1bb9237a775e87aebcaf`
- **Clean isolated base commit (`.benchmark/` excluded):** `e902c872872908ffa44e4cac97021c4431ff742f`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Original scorecard version:** `1.10` (`712282a85682...`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). For `candidate-04`, the initial Host invocation stopped before spawning `coding` pending preflight confirmation; `coding` was invoked once after providing the verified preflight session IDs. AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary (v1.11)

Retrospective comparison on 2026-12-20. [All tasks](../../../results.md) · [Scorecard](scorecard-v1.11-2026-12-20.json). Only successful runs set the references. Fastest: 62.850 s (`candidate-03`). Lowest estimate: USD 0.097776100 (`candidate-04`).

| Rank | Candidate | Model | Task /35 | Quality /25 | Findings /15 | Time /10 | Cost /10 | Iter /5 | Total /100 |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-01` | claude-sonnet-5.5 | 35.00 | 22.50 | 14.00 | 9.62 | 9.62 | 5.00 | **95.74** |
| 2 | `candidate-04` | gpt-6.1-terra | 35.00 | 22.50 | 15.00 | 4.43 | 10.00 | 5.00 | **91.93** |
| 3 | `candidate-02` | claude-opus-5.5 | 35.00 | 22.50 | 12.00 | 9.56 | 4.92 | 5.00 | **88.99** |
| 4 | `candidate-03` | gpt-5.3-codex | 35.00 | 17.50 | 11.00 | 10.00 | 8.49 | 5.00 | **86.99** |
| 5 | `candidate-05` | gemini-4-hydrogen | 35.00 | 22.50 | 11.00 | 6.07 | 3.94 | 5.00 | **83.51** |

The original owner selection `candidate-03` differs from the v1.11 winner `candidate-01` (95.74/100). Totals use unrounded components.

## Original weighted scores (v1.10)

| Rank | Candidate | Model | AC-1/2/3 | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass/pass/pass | 35.00 | 22.50 | 14.00 | 14.44 | 10.00 | 65.30 | 0 | **95.94** |
| 2 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass/pass/pass | 35.00 | 22.50 | 12.00 | 14.34 | 10.00 | 65.72 | 0 | **93.84** |
| 3 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass/pass/pass | 35.00 | 22.50 | 15.00 | 6.65 | 10.00 | 141.84 | 0 | **89.15** |
| 4 | `candidate-03` | `github-copilot/gpt-5.3-codex` | pass/pass/pass | 35.00 | 17.50 | 11.00 | 15.00 | 10.00 | 62.85 | 0 | **88.50** |
| 5 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass/pass/pass | 35.00 | 22.50 | 11.00 | 9.10 | 10.00 | 103.56 | 0 | **87.60** |

## Coding token usage and estimated cost

Coding totals include corrections. Estimated cost contributes up to 10 points in v1.11. OpenCode cost estimates have not been verified against GitHub Copilot bills. [Method and all runs](../../../coding-tokens.md).

| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `candidate-01` · claude-sonnet-5.5 | 22 | 266,790 | 12,567 | 279,379 | 4,042 | 310 | 0.101660 |
| `candidate-02` · claude-opus-5.5 | 18 | 207,331 | 12,581 | 219,930 | 4,517 | 190 | 0.198583 |
| `candidate-03` · gpt-5.3-codex | 13,108 | 300,288 | 0 | 313,396 | 2,835 | 0 | 0.115179 |
| `candidate-04` · gpt-6.1-terra | 48 | 463,487 | 31,899 | 495,434 | 5,817 | 1,119 | 0.097776 |
| `candidate-05` · gemini-4-hydrogen | 71,001 | 765,574 | 0 | 836,575 | 5,343 | 5,885 | 0.248130 |

## AI Quality Findings (Reported Severity, New-Code Scope)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`) — Quality decision: `accept`
- **[low]** `tests/comment-delete.test.mjs` — The UI acceptance test asserts regular expressions against page source instead of exercising rendered UI behavior.

### `candidate-02` (`github-copilot/claude-opus-5.5`) — Quality decision: `changes_required`
- **[medium]** `tests/comment-delete.test.mjs` — The UI acceptance test only reads page.tsx and checks source regular expressions; it never renders the component or exercises deletion behavior.

### `candidate-03` (`github-copilot/gpt-5.3-codex`) — Quality decision: `changes_required`
- **[medium]** `tests/comment-delete.test.mjs` — The focused tests assert regular expressions against source text instead of exercising the DELETE handler or rendered UI behavior.
- **[low]** `src/app/api/projects/[id]/comments/route.ts` — DELETE reinterprets the existing route's [id] parameter as a comment ID, whereas GET and POST use the same parameter as a project ID.

### `candidate-04` (`github-copilot/gpt-6.1-terra`) — Quality decision: `accept`
- No new-code findings reported.

### `candidate-05` (`github-copilot/gemini-4-hydrogen`) — Quality decision: `changes_required`
- **[medium]** `tests/comment-deletion.test.mjs` — The focused UI test reads page.tsx and asserts regular expressions against its source; it never renders the component, establishes different authenticated users, clicks a delete control, or observes the resulting list and count.
- **[low]** `src/app/projects/[id]/page.tsx` — A single deletingCommentId tracks all comment deletions, while only the button matching that ID is disabled. Starting deletion B while deletion A is pending changes the tracked ID, and either request's finally block can clear the other request's state.

## Human Selection & Integration Decision (original v1.10)

- **Weighted-score winner:** `candidate-01` (`github-copilot/claude-sonnet-5.5`, `95.94/100`)
- **Human selection:** `candidate-03` (`github-copilot/gpt-5.3-codex`, `run-01`) — matches weighted-score winner: `false` (weighted winner: `candidate-01`), approved by owner on `2026-12-20T09:43:38.319869+00:00`.
- **Owner UX ranking (reported separately from weighted score):** `candidate-03` > `candidate-05` > `candidate-04` > `candidate-02` > `candidate-01`.
- **Owner UX notes & selection rationale:** Independent of the weighted model scores, UX evaluation focused on delete action placement, visual consistency with the existing design, alignment, and action clarity. `candidate-03` was judged the strongest candidate (`candidate-01`'s button was too large and inconsistent with the existing color palette). Owner UX ranking: `candidate-03` > `candidate-05` > `candidate-04` > `candidate-02` > `candidate-01`. Accordingly, `candidate-03` was selected for integration.
- **Integration status:** Approved and integrated on `main` (local commit; not pushed).

## UI Screenshots (Independently Generated via Playwright)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`)
![candidate-01 UI preview](runs/candidate-01/run-01/checks/ui-preview.png)

### `candidate-02` (`github-copilot/claude-opus-5.5`)
![candidate-02 UI preview](runs/candidate-02/run-01/checks/ui-preview.png)

### `candidate-03` (`github-copilot/gpt-5.3-codex` — Owner Selected)
![candidate-03 UI preview](runs/candidate-03/run-01/checks/ui-preview.png)

### `candidate-04` (`github-copilot/gpt-6.1-terra`)
![candidate-04 UI preview](runs/candidate-04/run-01/checks/ui-preview.png)

### `candidate-05` (`github-copilot/gemini-4-hydrogen`)
![candidate-05 UI preview](runs/candidate-05/run-01/checks/ui-preview.png)
