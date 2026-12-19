# Benchmark Scorecard

**Version:** 1.8<br>
**Status:** Conversion method approved on November 19, 2026; scoring method and
execution limits updated on December 6, 2026; Sonar finding treatment clarified
on December 19, 2026; per-candidate Sonar execution specified on December 19,
2026

Version 1.3 replaces the human finding audit with deductions for every finding
reported by Quality at its reported severity, by owner decision for the pilot
and future tasks. Findings are AI judgments, not verified defects. Applying
this rule to the already frozen pilot is a disclosed retrospective change;
the original pilot records remain unchanged. Version 1.4 uses Coding duration
for time scoring. Version 1.5 compares each recorded duration with the fastest
verified duration in the same task, regardless of acceptance result. Applying
these changes to the pilot is retrospective. Version 1.6 requires each
Quality-reported Sonar finding to be counted once in the Quality findings
component; it does not automatically recalculate historical pilot scores.
Version 1.7 records a separate common-configuration Sonar scan for each frozen
candidate result. Missing or unavailable Sonar evidence is not an invented
score; this change does not rewrite past results.
Version 1.8 adds the owner-requested Sonar evidence statuses and separate raw
counts and deductions for future runs. Historical frozen scorecards are unchanged.
Future run records use the explicit Sonar statuses
`ran_clean`, `ran_with_findings`, `failed_to_start`, `unreachable`, `timed_out`,
or `not_run`. If the status is not `ran_clean` or `ran_with_findings`,
Sonar findings and Sonar deduction are `evidence_unavailable`, never zero.
An unmapped Sonar severity makes the raw Sonar deduction `unknown`; it must not
be guessed. Record the raw deduction separately for traceability. The weighted
Quality findings component still deducts each finding reported by Quality once,
without adding the raw Sonar deduction a second time.
Human preference is not an additional score component.

This is the approved conversion method for the weights in the
[progress report](progress-report.md#33-weighted-score). Freeze this scorecard's version or
hash and record each task's timing comparison cohort, mandatory checks, run limits,
and timeout policy before starting the comparison. The project execution
policy is one run per model per task and at most one corrective prompt per run;
record these limits before starting, as specified in
[BR-NFR-06](benchmark-requirements.md#2-existing-benchmark-process-requirements).
Approval of this method does not itself approve the SRS baseline or individual
tasks.

Workspace and invocation readiness follow the
[project protocol](benchmark-protocol.md#b-isolation-and-invocation-readiness):
use separate workspaces, databases, and uploads; Docker and credential brokers
are optional. No mount/sentinel proof or fixture-hash comparison is a scoring
or launch gate. Keep candidate labels neutral and use
`benchmark/<TASK-ID>/<candidate-id>/<run-id>` for run branches.

## One run: 100 points

| Component | Maximum | Conversion |
|---|---:|---|
| Task success | 35 | 35 if all mandatory criteria and checks pass without manual code correction |
| Code quality and maintainability | 25 | `2.5 × (maintainability + architecture)` |
| Quality findings | 15 | `max(0, 15 − 15B − 8H − 3M − L)` |
| Time efficiency | 15 | `15 × fastest verified Coding duration / candidate Coding duration` |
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
`github-copilot/kimi-k3.1-pro` as the fixed evaluator for scored tasks; its
selection rationale is documented in the
[evaluation roles](progress-report.md#fixed-quality-evaluator). Verify access
and actual child-session model selection as required by the
[project protocol](benchmark-protocol.md#project-wide-rules). Keep the review
prompt and rubric fixed across candidates and record their versions before the
benchmark; see the
[evaluation roles](progress-report.md#roles-and-experimental-variables).

- **Maintainability** (`dimension_scores.maintainability.score`): readability,
  modularity, and ease of change.
- **Architecture** (`dimension_scores.architecture_fit.score`): fit with
  existing architecture and project conventions.

For example, scores of 4 and 3 give `2.5 × (4 + 3) = 17.5` points.
Use evidence and the existing [Quality rubric](../.opencode/agents/quality.md).
The other Quality dimensions, including test design and security, remain in the
review and report but do not enter this component. Quality's dimension scores
are used as reported; the separate finding deduction can also reflect an issue
considered in a dimension score, so disclose this potential overlap.

### Quality findings: 0–15

Count every entry in the frozen Quality review's top-level `findings` list once,
using the severity reported by Quality. Each Sonar finding reported by Quality
must also appear exactly once in this list; the `sonar.findings` entries are
supporting evidence and are not deducted separately. This includes
non-functional or potential issues and findings not established as newly
introduced defects. Do not claim the findings were independently verified or
audited by a human.

| Severity | Symbol | Deduction per finding |
|---|---|---:|
| Blocker | B | 15 |
| High | H | 8 |
| Medium | M | 3 |
| Low | L | 1 |

Quality uses a consistent severity rubric: blocker prevents essential use or has a
critical safety impact; high substantially impairs an important function or
security; medium has a limited functional impact; low is minor and has little
impact. Base severity on evidence and task context, not model identity.

The component cannot go below 0. For example, one high and one medium finding
give `max(0, 15 − 8 − 3) = 4` points. Preserve the reported evidence and
severity for each finding. A missing review, incomplete findings list, or
missing or unrecognized severity makes this component and the overall score
`unknown`; do not guess. A blocker finding alone does not trigger the mandatory
acceptance gate unless a mandatory failure is separately verified.

### Time: 0–15

Use the same limits and measurement procedure for all candidates in a task.
Measure Coding wall-clock time from
the initial prompt until the final response and decision not to request another
correction, or until the run limit expires. Include permission waits, initial
checks and corrective rounds; record human interventions and delays separately.
Exclude subsequent independent checks and UAT; record their timing separately.
For each future run, capture this measurement through the Harness around the
actual Coding child-session call and write `start_ts`, `end_ts`, `duration_s`,
and `duration_source` to `runs/<candidate>/<run>/result.json`. Do not derive
timing from model/subagent text summaries or conversation screenshots. Use
`harness_timer` only for a verified wall-clock reading. If timestamps or the
harness timer are missing or unreliable, set `duration_s` to `null`, record the
reason in `duration_source`, and report the time score/total as `unknown`;
never estimate or fabricate a duration.

Find the shortest positive, reliable recorded Coding duration among all runs
for the same task, regardless of acceptance result. Each run with a reliable
duration receives `15 × shortest duration / its duration`; ties receive 15.
For example, durations of 10 and 20 minutes earn 15 and 7.5 points. A missing,
non-positive, or unreliable time is `unknown`, not 0, and is excluded from the
reference set. If any planned duration is unavailable, identify the reference
as the fastest measured rather than the fastest overall and label the other
time scores provisional; update them in a new record if the missing duration
becomes available. If no duration is reliable, all time scores are `unknown`.
The 30-minute Coding run limit and the mandatory acceptance gate still apply.
A fast failed or blocked run can set the reference; disclose this limitation.

For pilot `20261206-135851Z`, both Coding-duration timing and proportional
scoring were approved after the runs and deviate from its frozen scorecard.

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
| Quality findings | One high; one medium | 4 |
| Time | Fastest 10 minutes; candidate 20 minutes | 7.5 |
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

## Quality findings and final selection (reported separately)

After all blind Quality reviews are frozen, use their findings and severities
as reported for the finding component. No human finding audit is required.
Record the review evidence and explicitly distinguish AI-reported findings from
independently verified defects. Do not modify Quality's dimension scores.

After reviews are frozen and the user-approved neutral PR publication step is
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
| Candidate run branch (`benchmark/<TASK-ID>/<candidate-id>/<run-id>`) / PR URL (if published) | |
| Quality evaluator model / prompt / rubric version | |
| Human Quality audit | Not required; record if independently performed |
| AI Quality findings / evidence reference | |
| Mandatory checks and evidence | |
| Initial and final outcome; manual intervention | |
| Quality scores and review reference | |
| AI-reported findings by severity and evidence | |
| Fastest measured duration / candidate duration / delays | |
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
| Frozen AI Quality review references | |
| Selection rationale | |
| User approval to publish branches/PRs | |
| Explicit integration approval / target branch | |
