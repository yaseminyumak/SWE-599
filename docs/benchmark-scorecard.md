# Benchmark Scorecard

**Version:** 1.11<br>
**Status:** Conversion method approved on November 19, 2026; scoring method and
execution limits updated on December 6, 2026; Sonar finding treatment clarified
on December 19, 2026; runner timing handshake specified on December 20, 2026; per-candidate Sonar execution specified on December 19,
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
be guessed. Count only issues explicitly reported as blocker, high, medium,
or low in those four buckets; also record the number and original severities
of unmapped issues. Counts exclude unmapped issues and are not complete totals.
Record the raw deduction separately for traceability. The weighted
Quality findings component still deducts each finding reported by Quality once,
without adding the raw Sonar deduction a second time.
An unmapped raw Sonar severity does not by itself prevent scoring a complete
Quality findings list whose findings have valid Quality-rubric severities;
the separate raw deduction remains `unknown`.
Version 1.9 uses the task's acceptance criteria as the sole task-success
gate. Checks provide verification evidence and affect the gate only when
included in those criteria. It also specifies scoring-input availability and
the precedence of unverified duration over a failed acceptance gate.
Version 1.10 specifies the runner's timing handshake, its measured boundary
uncertainty, and the accepted candidate-accessible signal limitation.
Previously frozen scores are not rewritten.
Human preference is not an additional score component.

Version 1.11 (December 20, 2026) assigns 10 points each to time and estimated
Coding cost and 5 to corrective iterations. Only successful runs set references. It applies retrospectively to
TASK-0001 through TASK-0005 after review and owner selection. The original
1.10 results, pilot and [progress report](progress-report.md#33-weighted-score)
retain their historical weights. See the [recalculation](../.benchmark/results.md).

Freeze this scorecard's version or
hash and record each task's timing comparison cohort, acceptance criteria, run limits,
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
| Task success | 35 | 35 if all acceptance criteria pass without manual code correction |
| Code quality and maintainability | 25 | `2.5 × (maintainability + architecture)` |
| Quality findings | 15 | `max(0, 15 − 15B − 8H − 3M − L)` |
| Time efficiency | 10 | `10 × fastest successful Coding duration / candidate Coding duration` |
| Cost efficiency | 10 | `10 × lowest successful Coding cost / candidate Coding cost` |
| Corrective iterations | 5 | 0 rounds: 5; 1: 3.5; 2: 2; 3 or more: 0 |

### Task success and total score gate

Evaluate the final candidate output against the task's approved acceptance
criteria fixed before the run. Use recorded verification results and check
outputs as evidence. A check affects this gate only when it is included in
the acceptance criteria.

The approved task must contain a nonempty, uniquely identified criterion
set. Record a final `pass`, `fail`, or `unable_to_verify` and its evidence for each criterion;
missing, duplicate, or contradictory criterion records are `unable_to_verify`.
Quality's `partial` is a review observation, not a fourth final gate status:
record `pass` or `fail` only when independently supported by sufficient final
evidence; otherwise use `unable_to_verify`. Quality findings still use their
reported severities without a human audit. Quality's overall `decision` does
not by itself establish a verified acceptance failure.

- **35 points:** Every acceptance criterion is verified to pass
  without manual code correction.
- **0 points:** At least one acceptance criterion is verified to fail
  at final evaluation after the agreed corrective rounds, or manual code
  correction is needed to pass. If the run's duration is verified, its
  **total is also 0**, even if other components have points or are unavailable.
  If its duration is unverified, the total is `unknown` under the precedence
  rule below; retain the verified acceptance failure and 0 task-success points.
- **Unknown:** No failure is verified, but an acceptance criterion cannot be
  verified. Do not assign 0 or 35; the total is also unknown.

Corrective prompts are allowed and counted separately; an initial failure that
the candidate corrects does not itself trigger the final gate. Record both
the initial and final outcomes.

An infrastructure-blocked run or a run with insufficient evidence is not
automatically a failure; apply the total-score precedence below. A verified
model-attributable timeout counts as an acceptance failure only if the timeout
and failure rule were agreed beforehand and included in the acceptance criteria.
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
Each scored dimension must be a finite number between 0 and 5 inclusive;
missing, non-numeric, or out-of-range values make this component `unknown`.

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
Severity names are interpreted case-insensitively. The raw Sonar deduction is
the sum of the four severity counts times these weights, without a 15-point
cap; the separate weighted Quality findings component is floored at zero.

The component cannot go below 0. For example, one high and one medium finding
give `max(0, 15 − 8 − 3) = 4` points. Preserve the reported evidence and
severity for each finding. A missing review, incomplete findings list, or
missing or unrecognized severity makes this component `unknown`; apply the
total-score precedence below rather than guessing. A blocker finding alone
does not trigger the acceptance gate unless an acceptance criterion is
separately verified to fail.
If Sonar did not complete successfully, preserve Quality's non-Sonar
observations separately but mark the Sonar findings and deduction
`evidence_unavailable`; the combined `quality_score` and findings component
are `unknown`, not zero or a clean scan.

### Time: 0–10

Use the same limits and measurement procedure for all candidates in a task.
Measure Coding wall-clock time from immediately before the initial Coding child
call until the final response and Host's decision not to request another
correction, or until the run limit expires. Include permission waits, initial
checks and corrective rounds; record human interventions and delays separately.
Exclude subsequent independent checks and UAT; record their timing separately.
For each future run, the Harness records the initial child-call boundary,
the observed child returns and correction start, and the final decision.
`start_ts` is the initial child-call boundary; `end_ts` is the final decision
or limit, not necessarily the child return. One continuous sleep-inclusive
timer spans these boundaries, including intervening waits. Record the child
boundaries, timestamps, `duration_s`, and `duration_source` in the run record.
Do not derive timing from model/subagent text summaries or conversation screenshots. Use
`harness_timer` only for a verified wall-clock reading. If timestamps or the
harness timer are missing or unreliable, set `duration_s` to `null`, record the
reason in `duration_source`, and report the time score/total as `unknown`;
never estimate or fabricate a duration.

The draft runner timestamps a synchronous pre-delegation handshake on its
own sleep-inclusive clock. The resulting duration includes the handshake;
`timing_boundary_uncertainty_s` records the interval until the runner observes
that dispatch returned, an upper bound on pre-call overhead. A bound above one
second makes the duration `unknown`. The
handshake signal is candidate-accessible and is not tamper-proof; record
`timing_evidence_scope` as `candidate_accessible_handshake` and disclose this
limitation. In an isolated OpenCode v2.3.2 test, the `subagent` tool's
after-hook returned while the child was still running, so the runner does not
use it as a child-completion time. Child returns are recorded as runner
observations after session verification, not exact child-return instants.
If the run limit is reached without an exact limit boundary, duration is
`unknown`; the runner never substitutes the longer Host time.

Only runs earning 35 task-success points enter the efficiency comparison.
For each task, award 10 × shortest verified successful duration / own duration.
Successful runs taking 10 and 20 minutes earn 10 and 5 if 10 is the fastest.
Select time and cost references independently. Record raw measurements for
failed runs, mark both efficiency scores inapplicable (null) and retain the
total-score gate below. If no candidate succeeds, report no winner or reference.
Unverified or nonpositive measurements cannot set a reference. If a potential
reference is missing, mark affected comparisons provisional. An eligible run
missing its own measurement has an unknown total.

For pilot `20261206-135851Z`, both Coding-duration timing and proportional
scoring were approved after the runs and deviate from its frozen scorecard.

### Estimated Coding cost: 0–10

Use the [verified OpenCode estimate](../.benchmark/coding-tokens.md) in USD
for the Coding child session, including corrections. Exclude preflights, Host,
Quality and subscription fees. Compare consistent per-model rates across tasks.
For each task divide the lowest positive verified cost among successful runs
by the successful candidate's cost and multiply by 10. All ties at the best
time or lowest cost receive 10 points for that component.

Missing, nonpositive or unverified estimates receive an unknown cost score
and cannot set the reference. With incomplete cost coverage, other calculated
totals are provisional. Preserve the acceptance and duration precedence below.
Use the recorded USD precision, not rounded report cells.

### Iterations: 0–5

A corrective iteration is an additional prompt asking the candidate to correct
its implementation after the initial prompt. Do not count the initial prompt
or a permission approval as a corrective iteration. Record the prompt history
and apply the same procedure to every candidate.

| Corrective rounds | Points |
|---:|---:|
| 0 | 5 |
| 1 | 3.5 |
| 2 | 2 |
| 3 or more | 0 |

If the count cannot be verified, it is `unknown`.

## Total and reporting

For an eligible run, add the six component scores and round only the final
total to two decimal places. Apply these rules in order:

1. If this run's duration is missing or unverified, its total is `unknown`,
   even when an acceptance failure is verified. Record the failure separately.
2. Otherwise, a verified acceptance failure or required manual code correction
   gives a total of 0, even if another score input is unavailable.
3. Otherwise, if acceptance or a required scoring input is unknown, the total
   is `unknown`. Do not infer a value or redistribute weights.
4. Otherwise, add the components. If any planned duration or cost is missing,
   mark calculated totals provisional and recalculate in a new record when verified.

| Acceptance | This run's duration | Other score inputs | Total |
|---|---|---|---|
| Verified failure | Unknown | Any | `unknown` |
| Verified failure | Verified | Any | 0 |
| Unknown, no verified failure | Verified | Any | `unknown` |
| Pass | Verified | Complete; all planned durations and costs verified | Calculated final total |
| Pass | Verified | Complete; another duration or cost missing | Calculated provisional total |
| Pass | Verified | Quality, findings, cost or iterations unavailable | `unknown` |

The final score inputs are the frozen task and cohort; per-criterion final
evidence; each run's verified duration, estimated Coding cost and correction count; Sonar evidence;
and the frozen blind Quality review, including both scored dimensions and its
complete findings list. Coding completion alone does not supply the later
independent checks, Sonar, Quality review, or other candidates' durations.
Record each unavailable input and reason; do not present a provisional or
incomplete comparison as a final ranking.

Example only, not an actual result:

| Component | Example | Points |
|---|---|---:|
| Task success | All acceptance criteria pass | 35 |
| Quality | Maintainability 4; architecture 3 | 17.5 |
| Quality findings | One high; one medium | 4 |
| Time | Fastest 10 minutes; candidate 20 minutes | 5 |
| Cost | Lowest USD 0.10, candidate USD 0.20 | 5 |
| Iterations | One corrective round | 3.5 |
| **Total** | | **70** |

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
| Acceptance criteria outcomes and evidence | |
| Initial and final outcome; manual intervention | |
| Quality scores and review reference | |
| AI-reported findings by severity and evidence | |
| Fastest measured duration / candidate duration / delays | |
| Lowest estimated Coding cost / candidate cost (USD) / cost score | |
| Corrective rounds / prompt history reference | |
| Component scores / total or `unknown` | |
| Tokens / cost / traceability evidence | |
| Infrastructure issues / limitations | |

## Experiment-level selection template

| Field | Record |
|---|---|
| Experiment / task / shared Issue and scope version | |
| Weighted-score winner (candidate/model and aggregate score) | |
| User-selected candidate/model | |
| Selected implementation `run_id` | |
| Selection matches weighted-score winner | |
| Frozen AI Quality review references | |
| Selection rationale | |
| User approval to publish branches/PRs | |
| Explicit integration approval / target branch | |
