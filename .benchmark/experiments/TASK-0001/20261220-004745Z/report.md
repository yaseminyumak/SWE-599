# TASK-0001 Benchmark Report (`20261220-004745Z`)

- **Task:** TASK-0001 — Open Commenter's Profile (Issue `#5`)
- **Frozen repo base commit:** `2f6f2dcefb7da180b2aea3a6fd48f63c5d49cb4a`
- **Clean isolated base commit (`.benchmark/` excluded):** `0564a6663fd7ddf27610d789245d100593a5fb03`
- **Fixed Quality evaluator:** `github-copilot/kimi-k3.1-pro` (blind reviews frozen before unblinding)
- **Scorecard version:** `1.10` (`712282a85682...`)
- **Fastest verified Coding duration:** `39.27s` (`candidate-03`)
- **Limitations:** Network/OS isolation during provider calls is `unverified` (local macOS host processes). AI Quality findings are AI judgments, not human-verified defects, and may overlap with Quality dimension scores.

## Weighted Scorecard Summary

| Rank | Candidate | Model | AC-1 / AC-2 | Task (/35) | Quality (/25) | Findings (/15) | Time (/15) | Iter (/10) | Coding Dur (s) | Sonar New | Total (/100) |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | `candidate-03` | `github-copilot/gpt-5.3-codex` | pass/pass | 35.00 | 25.00 | 14.00 | 15.00 | 10.00 | 39.27 | 0 | **99.00** |
| 2 | `candidate-01` | `github-copilot/claude-sonnet-5.5` | pass/pass | 35.00 | 25.00 | 14.00 | 14.83 | 10.00 | 39.71 | 0 | **98.83** |
| 3 | `candidate-02` | `github-copilot/claude-opus-5.5` | pass/pass | 35.00 | 22.50 | 14.00 | 9.65 | 10.00 | 61.03 | 1 | **91.15** |
| 4 | `candidate-05` | `github-copilot/gemini-4-hydrogen` | pass/pass | 35.00 | 25.00 | 15.00 | 4.85 | 10.00 | 121.42 | 0 | **89.85** |
| 5 | `candidate-04` | `github-copilot/gpt-6.1-terra` | pass/pass | 35.00 | 25.00 | 15.00 | 4.49 | 10.00 | 131.21 | 0 | **89.49** |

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

## Human Selection & Integration Decision

- **Weighted-score winner:** `candidate-03` (`github-copilot/gpt-5.3-codex`, `99.00/100`)
- **Human selection:** `candidate-03` (`github-copilot/gpt-5.3-codex`, `run-01`) — matches weighted-score winner (`true`), approved by owner on `2026-12-20T01:09:20.642981+00:00` after local verification.
- **Integration status:** Approved and applied to `main` (local commit; not pushed).
