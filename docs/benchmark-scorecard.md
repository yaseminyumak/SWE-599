# Benchmark Scorecard

**Version:** 1.2<br>
**Status:** Conversion method approved on November 19, 2026; execution limits
updated on December 6, 2026

Version 1.1 adds required human finding-audit and final-selection records. The
100-point weights and conversion rules are unchanged; human preference is not
an additional score component. Version 1.2 records the project-wide run,
correction, time-target and human-audit decisions without changing the
conversion rules.

This is the approved conversion method for the weights in the
[progress report](progress-report.md#33-weighted-score). Freeze this scorecard's version or
hash and record each task's target time, mandatory checks, run limits,
and timeout policy before starting the comparison. The project execution
policy is one run per model per task and at most one corrective prompt per run;
record these limits before starting, as specified in
[BR-NFR-06](benchmark-requirements.md#2-existing-benchmark-process-requirements).
Approval of this method does not itself approve the SRS baseline or individual
tasks.

## One run: 100 points

| Component | Maximum | Conversion |
|---|---:|---|
| Task success | 35 | 35 if all mandatory criteria and checks pass without manual code correction |
| Code quality and maintainability | 25 | `2.5 × (maintainability + architecture)` |
| Introduced defects | 15 | `max(0, 15 − 15B − 8H − 3M − L)` |
| Time efficiency | 15 | `15 × min(1, target time / elapsed time)` |
| Corrective iterations | 10 | 0 rounds: 10; 1: 7; 2: 4; 3 or more: 0 |

### Acceptance gate

If a mandatory criterion or check is verified to fail at the final evaluation
after the agreed corrective rounds, the total for that run is **0**, even if
other components have points. If manual code correction is needed to pass,
record the original run as unsuccessful with a total of 0. Corrective prompts
are allowed and counted separately; an initial failure that is corrected by
the candidate does not itself trigger the final gate. Record both outcomes.

An infrastructure-blocked run or a run with insufficient evidence is
`unknown`, not automatically a failure. A verified model-attributable timeout
counts as a failure only if that rule and the timeout were agreed beforehand.
Record the cause and evidence; do not silently discard any run.

### Quality: 0–25

Use the blind Quality review's 0–5 scores for the two dimensions below. Use
`github-copilot/kimi-k3` as the fixed evaluator; its selection rationale and
access-verification requirement are documented in the
[evaluation roles](progress-report.md#fixed-quality-evaluator). Keep the review prompt
and rubric fixed across candidates and record their versions before the
benchmark; see the
[evaluation roles](progress-report.md#roles-and-experimental-variables).

- **Maintainability:** readability, modularity, and ease of change.
- **Architecture:** fit with existing architecture and project conventions.

For example, scores of 4 and 3 give `2.5 × (4 + 3) = 17.5` points.
Use evidence and the existing [Quality rubric](../.opencode/agents/quality.md).
The other Quality dimensions, including test design and security, remain in the
review and report but do not enter this component. For this component, assess
structural quality issues separately from defects already counted below; do not
deduct for the same finding twice.

### Defects: 0–15

Count distinct, verified defects introduced by the candidate and still present
in the final submitted result:

| Severity | Symbol | Deduction per defect |
|---|---|---:|
| Blocker | B | 15 |
| High | H | 8 |
| Medium | M | 3 |
| Low | L | 1 |

Use a consistent severity rubric: blocker prevents essential use or has a
critical safety impact; high substantially impairs an important function or
security; medium has a limited functional impact; low is minor and has little
impact. Base severity on evidence and task context, not model identity.

The component cannot go below 0. For example, one high and one medium defect
give `max(0, 15 − 8 − 3) = 4` points. Record evidence and severity for each
finding; do not count duplicate reports or pre-existing defects. If a
finding's existence, severity, or baseline status cannot be established, mark
the component and overall score `unknown` rather than guessing.

### Time: 0–15

Use a 30-minute target for every task. Use the same target, limits, and
measurement procedure for all candidates. Measure
wall-clock time from the initial prompt to the accepted result, including
waiting and corrective rounds; record human interventions and delays separately.

Finishing at or below the target earns 15 points; slower results receive
`15 × target / elapsed` points. For example, a 10-minute target and 20-minute
result give 7.5 points. A missing, non-positive, or unreliable time is
`unknown`, not 0. The target is a scoring reference, not a timeout; agree on
the separate hard limit in advance.

### Iterations: 0–10

A corrective iteration is an additional prompt asking the candidate to correct
its implementation after the initial prompt. Do not count the initial prompt
or a permission approval as a corrective iteration. Record the prompt history
and apply the same procedure to every candidate.

| Corrective rounds | Points |
|---:|---:|
| 0 | 10 |
| 1 | 7 |
| 2 | 4 |
| 3 or more | 0 |

If the count cannot be verified, it is `unknown`.

## Total and reporting

For an eligible run, add the five component scores and round only the final
total to two decimal places. If a mandatory failure is verified, use 0. If no
mandatory failure is verified but a required component or acceptance status is
unknown, the total is `unknown`; do not infer a value or redistribute weights.

Example only, not an actual result:

| Component | Example | Points |
|---|---|---:|
| Task success | All mandatory checks pass | 35 |
| Quality | Maintainability 4; architecture 3 | 17.5 |
| Defects | One high; one medium | 4 |
| Time | 10-minute target; 20-minute result | 7.5 |
| Iterations | One corrective round | 7 |
| **Total** | | **71** |

If separately approved protocol changes permit repeated runs, the model score
for a task is the arithmetic mean of all its run totals, including verified
failures scored 0. Do not calculate a
complete mean if any planned run is `unknown` or missing. Report the individual
results, success counts, missing/blocked counts, and repetition count alongside
the mean. Compare models on the same approved task set and repetitions; do not
silently replace missing runs or choose only successful runs.

Report token counts, actual cost where available, traceability, raw checks,
Quality findings, and human interventions separately. Host calculates the
weighted result after the blind review; Quality does not see model identity,
cost, timing, or other candidates' results before its review is complete.

## Human validation and final selection (reported separately)

After all blind Quality reviews are frozen, the project owner audits the
Quality findings for every
candidate. Review one candidate at a time using only its neutral bundle, task
and acceptance criteria, deterministic evidence, and Quality findings. The
owner has seen the assignment; disclose that this audit is not blind. Record each
finding as `confirmed`, `rejected`, `modified`, or `unable_to_verify`, with
brief evidence. `confirmed` means the finding's existence, introduced status,
and severity are verified; count it in the defect component. `rejected` means
the finding is not a defect or is pre-existing; do not count it. `modified`
means the reviewer corrected the finding or severity and verified the revised
result; count only that verified result. If any finding remains
`unable_to_verify`, follow the existing `unknown` rule rather than guessing.
The human audit does not replace or adjust Quality's maintainability or
architecture scores.

After the audit is frozen and the user-approved neutral PR publication step is
complete, present model identities and metrics to the user. Record the final
selected model/candidate, the highest weighted-score model/candidate, whether
they match, the particular `run_id` selected for integration, the user's
rationale, and explicit integration approval. These are required reported
outcomes, not points in the 100-point score. Report any mismatch between the
score winner and user selection explicitly.

## Manual run scorecard template

| Field | Record |
|---|---|
| Task / SRS IDs / specification version | |
| GitHub Issue number / URL | |
| Candidate label / run ID / base commit | |
| Candidate run branch / PR URL (if published) | |
| Quality evaluator model / prompt / rubric version | |
| Human reviewer label / blinded status | |
| Quality finding dispositions / evidence reference | |
| Mandatory checks and evidence | |
| Initial and final outcome; manual intervention | |
| Quality scores and review reference | |
| Verified defects by severity and evidence | |
| Target time / elapsed time / delays | |
| Corrective rounds / prompt history reference | |
| Component scores / total or `unknown` | |
| Tokens / cost / traceability evidence | |
| Infrastructure issues / limitations | |

## Experiment-level selection template

| Field | Record |
|---|---|
| Experiment / task / frozen manifest version | |
| Weighted-score winner (candidate/model and aggregate score) | |
| User-selected candidate/model | |
| Selected implementation `run_id` | |
| Selection matches weighted-score winner | |
| Human finding-audit reference | |
| Selection rationale | |
| User approval to publish branches/PRs | |
| Explicit integration approval / target branch | |
