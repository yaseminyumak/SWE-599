# TASK-0001 Benchmark Report (`20261220-004745Z`)

- **Task:** TASK-0001 — Open Commenter's Profile (Issue `#5`)
- **Frozen repo base commit:** `2f6f2dcefb7da180b2aea3a6fd48f63c5d49cb4a`
- **Clean isolated base commit (`.benchmark/` excluded):** `0564a6663fd7ddf27610d789245d100593a5fb03`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Original scorecard version:** `1.10` (`712282a85682...`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary (v1.11)

Retrospective comparison on 2026-12-20. [All tasks](../../../results.md) · [Scorecard](scorecard-v1.11-2026-12-20.json). Only successful runs set the references. Fastest: 39.270 s (`candidate-03`). Lowest estimate: USD 0.040093500 (`candidate-01`).

| Rank | Candidate | Model | Task /35 | Quality /25 | Findings /15 | Time /10 | Cost /10 | Iter /5 | Total /100 |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-01` | claude-sonnet-5.5 | 35.00 | 25.00 | 14.00 | 9.89 | 10.00 | 5.00 | **98.89** |
| 2 | `candidate-03` | gpt-5.3-codex | 35.00 | 25.00 | 14.00 | 10.00 | 4.24 | 5.00 | **93.24** |
| 3 | `candidate-04` | gpt-6.1-terra | 35.00 | 25.00 | 15.00 | 2.99 | 4.00 | 5.00 | **87.00** |
| 4 | `candidate-02` | claude-opus-5.5 | 35.00 | 22.50 | 14.00 | 6.43 | 2.40 | 5.00 | **85.34** |
| 5 | `candidate-05` | gemini-4-hydrogen | 35.00 | 25.00 | 15.00 | 3.23 | 1.63 | 5.00 | **84.87** |

The original owner selection `candidate-03` differs from the v1.11 winner `candidate-01` (98.89/100). Totals use unrounded components.

## Original weighted scores (v1.10)

| Rank | Candidate | Model | AC-1 / AC-2 | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-03` | `github-copilot/gpt-5.3-codex` | pass/pass | 35.00 | 25.00 | 14.00 | 15.00 | 10.00 | 39.27 | 0 | **99.00** |
| 2 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass/pass | 35.00 | 25.00 | 14.00 | 14.83 | 10.00 | 39.71 | 0 | **98.83** |
| 3 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass/pass | 35.00 | 22.50 | 14.00 | 9.65 | 10.00 | 61.03 | 1 | **91.15** |
| 4 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass/pass | 35.00 | 25.00 | 15.00 | 4.85 | 10.00 | 121.42 | 0 | **89.85** |
| 5 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass/pass | 35.00 | 25.00 | 15.00 | 4.49 | 10.00 | 131.21 | 0 | **89.49** |

## Coding token usage and estimated cost

Coding totals include corrections. Estimated cost contributes up to 10 points in v1.11. OpenCode cost estimates have not been verified against GitHub Copilot bills. [Method and all runs](../../../coding-tokens.md).

| Model | Input | Cache read | Cache write | Input incl. cache | Output | Reasoning | Est. cost (USD) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `candidate-01` · claude-sonnet-5.5 | 14 | 127,530 | 4,061 | 131,605 | 1,662 | 54 | 0.040094 |
| `candidate-02` · claude-opus-5.5 | 16 | 173,112 | 11,275 | 184,403 | 3,454 | 331 | 0.166761 |
| `candidate-03` · gpt-5.3-codex | 19,777 | 198,400 | 0 | 218,177 | 1,803 | 0 | 0.094572 |
| `candidate-04` · gpt-6.1-terra | 66 | 666,006 | 30,714 | 696,786 | 4,353 | 1,319 | 0.100119 |
| `candidate-05` · gemini-4-hydrogen | 73,472 | 858,294 | 0 | 931,766 | 5,257 | 4,227 | 0.245710 |

## AI Quality Findings (Reported Severity, New-Code Scope)

### `candidate-01` (`github-copilot/claude-sonnet-5.5`)
- **[low]** `tests/comment-author-link.test.mjs` — The newly added focused tests assert page source text rather than rendered link behavior, and they do not verify actual navigation or preservation of order across multiple comments.

### `candidate-02` (`github-copilot/claude-opus-5.5`)
- **[low]** `tests/comment-author-link.test.mjs` — The new profile-route existence test has no explicit assertion.

### `candidate-03` (`github-copilot/gpt-5.3-codex`)
- **[low]** `tests/project-comments-profile-link.test.mjs` — The focused tests assert global regular expressions against the page source rather than testing rendered comment links and navigation behavior.

### `candidate-04` (`github-copilot/gpt-6.1-terra`)
- No new-code findings reported.

### `candidate-05` (`github-copilot/gemini-4-hydrogen`)
- No new-code findings reported.

## Human Selection & Integration Decision (original v1.10)

- **Weighted-score winner:** `candidate-03` (`github-copilot/gpt-5.3-codex`, `99.00/100`)
- **Human selection:** `candidate-03` (`github-copilot/gpt-5.3-codex`, `run-01`) — matches weighted-score winner (`true`), approved by owner on `2026-12-20T01:09:20.642981+00:00` after local verification.
- **Integration status:** Approved and applied to `main` (local commit; not pushed).
