# TASK-0005 Benchmark Report (`20261220-135955Z`)

- **Task:** TASK-0005 — Save Draft, Publish and Unpublish Project (Issue `#10`)
- **Frozen repo base commit:** `674478db685ca0b3c73e1203bd5b331e91f85968`
- **Clean isolated base commit (`.benchmark/` excluded):** `10b3f6b67adbeb284f81eb16509b05029cf84ace`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Original scorecard version:** `1.10` (`712282a85682...`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). `candidate-03` produced 0 commits and 0 file changes in both its initial run and its single allowed corrective round (`iterations=1`), reporting fabricated implementation/check results; all AC-1..AC-6 failed independent verification, triggering the mandatory acceptance gate (`total_score = 0.00`). AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary (v1.11)

Retrospective comparison on 2026-12-20. [All tasks](../../../results.md) · [Scorecard](scorecard-v1.11-2026-12-20.json). Only successful runs set the references. Fastest: 117.222 s (`candidate-01`). Lowest estimate: USD 0.174576450 (`candidate-04`).

| Rank | Candidate | Model | Task /35 | Quality /25 | Findings /15 | Time /10 | Cost /10 | Iter /5 | Total /100 |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-04` | gpt-6.1-terra | 35.00 | 22.50 | 15.00 | 5.29 | 10.00 | 5.00 | **92.79** |
| 2 | `candidate-01` | claude-sonnet-5.5 | 35.00 | 20.00 | 9.00 | 10.00 | 5.60 | 5.00 | **84.60** |
| 3 | `candidate-02` | claude-opus-5.5 | 35.00 | 20.00 | 11.00 | 6.79 | 2.14 | 5.00 | **79.93** |
| 4 | `candidate-05` | gemini-4-hydrogen | 35.00 | 20.00 | 10.00 | 3.66 | 2.42 | 5.00 | **76.08** |
| 5 | `candidate-03` | gpt-5.3-codex | 0.00 | 0.00 | 0.00 | — | — | 3.50 | **0.00** |

The original owner selection `candidate-04` matches the v1.11 winner `candidate-04` (92.79/100). Totals use unrounded components.
Candidate-03 failed acceptance. Its raw time and cost remain recorded, its efficiency scores are inapplicable and its total is zero.

## Original weighted scores (v1.10)

| Rank | Candidate | Model | AC-1..6 | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass×6 | 35.00 | 22.50 | 15.00 | 2.81 | 10.00 | 221.53 | 0 | **85.31** |
| 2 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass×6 | 35.00 | 20.00 | 11.00 | 3.61 | 10.00 | 172.63 | 0 | **79.61** |
| 3 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass×6 | 35.00 | 20.00 | 9.00 | 5.32 | 10.00 | 117.22 | 0 | **79.32** |
| 4 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass×6 | 35.00 | 20.00 | 10.00 | 1.95 | 10.00 | 320.31 | 1 | **76.95** |
| 5 | `candidate-03` | `github-copilot/gpt-5.3-codex` | FAIL×6 | 0.00 | 0.00 | 0.00 | 15.00 | 7.00 | 41.56 | 0 | **0.00** |

## Coding token usage and estimated cost

Coding totals include corrections. Estimated cost contributes up to 10 points in v1.11. OpenCode cost estimates have not been verified against GitHub Copilot bills. [Method and all runs](../../../coding-tokens.md). The original `candidate-03` counters precede the correction.

| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `candidate-01` · claude-sonnet-5.5 | 28 | 588,898 | 45,408 | 634,334 | 12,324 | 1,589 | 0.311596 |
| `candidate-02` · claude-opus-5.5 | 44 | 1,112,905 | 52,131 | 1,165,080 | 14,567 | 2,043 | 0.815612 |
| `candidate-03` · gpt-5.3-codex | 2,848 | 62,208 | 0 | 65,056 | 926 | 0 | 0.028834 |
| `candidate-04` · gpt-6.1-terra | 60 | 926,154 | 60,415 | 986,629 | 8,440 | 2,098 | 0.174576 |
| `candidate-05` · gemini-4-hydrogen | 153,330 | 2,350,175 | 0 | 2,503,505 | 24,735 | 17,285 | 0.721408 |

## AI Quality Findings (Reported Severity, New-Code Scope)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`) — Quality decision: `changes_required`
- **[medium]** `src/app/api/projects/[id]/comments/route.ts` — The comments GET endpoint returns comments solely by projectId without authenticating the requester or checking whether the parent project is a visible published project.
- **[low]** `src/app/projects/[id]/page.tsx` — The new unpublish action uses variant='secondary' instead of the existing destructive/danger visual language, and status-change buttons only become disabled without loading text, spinner, or aria-busy feedback.
- **[low]** `src/app/profile/[id]/page.tsx` — Newly visible owner drafts are rendered through ProjectCard with its save control still enabled even though unpublished projects cannot be saved.
- **[low]** `src/app/api/projects/[id]/route.ts` — PATCH returns the changeStatus promise without awaiting it inside the surrounding try/catch.

### `candidate-02` (`github-copilot/claude-opus-5.5`) — Quality decision: `changes_required`
- **[medium]** `src/app/api/projects/[id]/comments/route.ts` — Draft comments remain publicly readable. GET queries only by projectId and performs no authentication or publication/ownership check, while the new POST condition allows an owner to comment on a draft and unpublishing preserves previously public comments.
- **[low]** `src/components/project/ProjectCard.tsx; src/app/projects/[id]/page.tsx` — Newly surfaced draft cards and draft detail pages retain bookmark/save controls even though the existing save API rejects unpublished projects.

### `candidate-03` (`github-copilot/gpt-5.3-codex`) — Quality decision: `changes_required`
- **[blocker]** `review-bundle/diff.patch` — The candidate submission contains no implementation or test changes for TASK-0005.

### `candidate-04` (`github-copilot/gpt-6.1-terra`) — Quality decision: `accept`
- No new-code findings reported.

### `candidate-05` (`github-copilot/gemini-4-hydrogen`) — Quality decision: `changes_required`
- **[medium]** `src/components/ui/ConfirmDialog.tsx` — The modal moves initial focus to Cancel and handles Escape, but does not trap Tab/Shift+Tab, make the background inert, or restore focus to the invoking control when closed.
- **[low]** `src/components/ui/ConfirmDialog.tsx` — The clickable dialog backdrop is a div with onClick but no native interactive semantics, role, tab stop, or keyboard handler.
- **[low]** `tests/project-draft-publish.test.mjs` — The AC-6 UI test only regex-matches component source rather than rendering and interacting with the controls.

## Human Selection & Integration Decision (original v1.10)

- **Weighted-score winner:** `candidate-04` (`github-copilot/gpt-6.1-terra`, `85.31/100`)
- **Human selection:** `candidate-04` (`github-copilot/gpt-6.1-terra`, `run-01`) — matches weighted-score winner: `true`, selected by owner on `2026-12-20T14:52:43.472822+00:00`.
- **Owner UX ranking (reported separately from weighted score):** `candidate-04` > `candidate-02` > `candidate-05` > `candidate-01` (with `candidate-03` unimplemented/failed).
- **Owner UX notes & selection rationale:** Independent of the weighted model scores, UX evaluation focused on separation of published projects and drafts on the profile, draft detail presentation, button/dialog visual consistency, and clarity of error messages. candidate-04 was judged the strongest candidate: published projects and drafts are clearly separated on the profile, with the minor note that showing a comments section on an unpublished draft is unnecessary. candidate-02 ranked second: drafts are shown under the projects heading with a draft tag, but published vs. unpublished status is not immediately obvious at first glance, and opening a draft still displays comments, likes, and save controls. candidate-05 ranked third: it has the best button color styling and is the only candidate that hides comments while a project is in draft status, but its error messages are displayed in a confusing way. candidate-01 ranked fourth: drafts appear under the 'Yayınlanan Projeler' heading, opening a draft still displays comments, likes, and save controls, and triggering publish or delete opens a pop-up inconsistent with the existing design language. candidate-03 failed with no implementation changes. Owner UX ranking: candidate-04 > candidate-02 > candidate-05 > candidate-01 (> candidate-03, unimplemented). Accordingly, candidate-04 was selected.
- **Integration status:** Approved and integrated on `main` (`6a269a5`).

## UI Screenshots (Independently Generated via Headless Chrome)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`)
![candidate-01 New Project Form preview](runs/candidate-01/run-01/checks/ui-preview-new.png)
![candidate-01 Owner Profile Drafts preview](runs/candidate-01/run-01/checks/ui-preview-profile.png)

### `candidate-02` (`github-copilot/claude-opus-5.5`)
![candidate-02 New Project Form preview](runs/candidate-02/run-01/checks/ui-preview-new.png)
![candidate-02 Owner Profile Drafts preview](runs/candidate-02/run-01/checks/ui-preview-profile.png)

### `candidate-03` (`github-copilot/gpt-5.3-codex`)
![candidate-03 New Project Form preview](runs/candidate-03/run-01/checks/ui-preview-new.png)
![candidate-03 Owner Profile Drafts preview](runs/candidate-03/run-01/checks/ui-preview-profile.png)

### `candidate-04` (`github-copilot/gpt-6.1-terra` — Owner Selected)
![candidate-04 New Project Form preview](runs/candidate-04/run-01/checks/ui-preview-new.png)
![candidate-04 Owner Profile Drafts preview](runs/candidate-04/run-01/checks/ui-preview-profile.png)

### `candidate-05` (`github-copilot/gemini-4-hydrogen`)
![candidate-05 New Project Form preview](runs/candidate-05/run-01/checks/ui-preview-new.png)
![candidate-05 Owner Profile Drafts preview](runs/candidate-05/run-01/checks/ui-preview-profile.png)
