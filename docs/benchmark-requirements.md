# Benchmark Requirements and Protocol

**Document Version:** 1.5<br>
**Date:** December 19, 2026<br>
**Revision:** Isolation and invocation readiness aligned with the December 19
host-local workflow; per-candidate Sonar analysis specified; product
requirements are unchanged.<br>
**Status:** Benchmark-process baseline and scorecard recorded; TASK-0001
acceptance criteria and shared Issue approved; candidate-a run-01 completed
with verification blockers, with the remaining candidate runs and Quality
reviews not started.

## 1. Purpose and Scope

This document separates the AI coding-model comparison methodology from the
ELCE product requirements in the [ELCE SRS](srs.md). The
[project protocol](benchmark-protocol.md) specifies the pilot and scored-run
workflow. Task-specific criteria and execution inputs are approved and frozen
in the corresponding task Issue and experiment manifest.

The ELCE SRS remains the source of product requirements. A benchmark task may
reference relevant ELCE requirement IDs, but the benchmark's models, runner,
records, isolation, and review workflow are not ELCE product functionality.

## 2. Existing Benchmark-Process Requirements

These identifiers distinguish benchmark-process requirements from ELCE
product requirements.

- **BR-NFR-01 — Prompt and Interaction Logging:** Prompts, agent response
  summaries, task outcomes, and relevant corrective iterations shall be
  recorded chronologically as part of the task and candidate records under
  `.benchmark/` or another user-approved storage location. Records shall not
  contain secrets.
- **BR-NFR-02 — Evaluation Evidence:** Each evaluated task shall have evidence
  of its outcome, such as build results, lint results, test results,
  screenshots, or documented manual verification.
- **BR-NFR-03 — Baseline Consistency:** Agents shall not receive materially
  different functional requirements for equivalent comparison tasks. Any
  change shall be versioned and recorded.
- **BR-NFR-04 — Task Traceability:** Each benchmark task shall reference the
  relevant ELCE SRS requirement IDs and its acceptance criteria, be tracked in
  one approved GitHub Issue shared by all candidates, and link each candidate
  run's neutral branch and (when published) pull request.
- **BR-NFR-05 — Quality and Selection Traceability:** Preserve each candidate's
  AI Quality findings and reported severity; score every finding without a
  required human finding audit, and do not present it as a verified defect.
  The user shall record the selected candidate,
  weighted-score winner, whether they match, selected implementation `run_id`,
  selection rationale, and explicit integration approval. Report these human
  decisions separately from the weighted model score.
- **BR-NFR-06 — Run and Correction Limit:** For both the pilot and scored
  benchmark, plan one Coding run per model per task. Within that run, allow at
  most one corrective prompt; a correction is not a separate run. Do not
  silently repeat or replace failed, blocked, or missing runs. Any exception
  requires separate user approval and a documented protocol change.
- **BR-NFR-07 — Run Duration:** Each Coding run has a 30-minute wall-clock
  limit, including permission waits, initial checks, and any corrective prompt.
  Capture `started_at`/`ended_at` and `start_ts`/`end_ts` automatically at
  the initial Harness child-call start and the final decision/limit boundaries,
  along with child return and corrective-call boundaries, and write `duration_s` and
  `duration_source` to `runs/<candidate>/<run>/result.json`. Do not derive
  timing from model/subagent text summaries. If timing is missing or cannot
  be verified, set `duration_s` to `null` and record a one-line reason in
  `duration_source`; never estimate it. The scorecard compares Coding durations
  within each task and excludes independent checks and UAT after the run.
- **BR-NFR-08 — Task Completion:** Complete and record the runs, applicable
  checks, blind reviews, and evaluation for all five candidates.
  A verified task or check failure remains a failed result and is included in
  the comparison under the scorecard; it does not by itself invalidate the
  evaluation. Infrastructure-blocked or insufficiently evidenced outcomes
  remain `blocked` or `unknown`, not model failures.
- **BR-NFR-09 — Isolation and Invocation Readiness:** Prepare five separate
  workspaces from the frozen base using Git worktrees or clean copies. Give
  each an independent SQLite database and `uploads` folder initialized from
  the same approved seed and fixtures; do not access or modify working
  database/uploads or share mutable candidate state. Docker containers and
  credential brokers are optional; container, mount, sentinel, and hash
  comparison evidence are not readiness requirements. Use neutral labels and
  the branch pattern `benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Configure
  each Coding model and the fixed Quality evaluator explicitly in separate
  profiles, verify their effective agents with `opencode debug agents`, and
  run account/model preflights through Host child sessions. Record parent and
  child session IDs and observed models; inspect and redact logs/exports so
  they contain no secrets.
- **BR-NFR-10 — Per-Candidate Sonar Analysis:** Use one shared Sonar
  configuration and equivalent scanner and service settings for every
  candidate's frozen committed output. Run each scan in its own analysis
  directory with a distinct task/candidate/run project key. If a scan
  cannot start or its completed issue result is unavailable, record exactly
  `failed_to_start`, `unreachable`, `timed_out`, or `not_run` in
  `sonar_status`; do not call it `ran_clean` or infer zero findings. Completed
  scans use `ran_clean` or `ran_with_findings`. Preserve scanner/API raw logs,
  report references, counts for blocker/high/medium/low, and calculated
  Sonar deduction where available. Keep credentials and identifying review
  metadata out of shared evidence.

### 2.1 Pilot Task: Comment Character Counter

As a pilot, add a live character counter to the project detail
comment field, showing the existing 500-character limit. The counter updates
as the user types and resets when a comment is successfully submitted.
Preserve the existing comment submission behavior.

The pilot is separate from the scored tasks. Use it to exercise isolation,
checks, and the fixed Quality review workflow. The
[project protocol](benchmark-protocol.md) records the execution procedure,
checks, pass criteria, and failure handling.
PM drafts the detailed task and acceptance criteria during the pilot for user
approval. The protocol is a plan, not evidence that prerequisites or the pilot
have passed.

### 2.2 Planned Benchmark Task: Follower and Following Lists

Make the follower and following counts on a person's profile clickable so
signed-in users can view the corresponding read-only lists, including when a
count is zero. Guests receive a sign-in or registration prompt and no list
contents.

The approved Issue #4 lists FR-03, FR-07, FR-25, NFR-06, NFR-08, NFR-09,
NFR-11, NFR-12, NFR-01, UI-03, UI-04, and UI-06. Preserve existing follow
relationships, counts, and follow/unfollow functionality. Issue #4 contains
the complete scope, behavior, and acceptance criteria.

The detailed task specification and acceptance criteria are recorded in shared
GitHub Issue #4 and were confirmed approved by the owner on December 19, 2026.
Issue #4 is the task-level source of truth; the frozen TASK-0001 manifest
records the experiment inputs, candidate-a outcome, verification blockers,
and network/OS-boundary limitations.

### 2.3 Planned Benchmark Task: Discovery Sorting

Allow users to sort published projects on the discovery page by newest, most
liked, or most commented. Sorting should work together with the existing
keyword search and category filter. Preserve the existing newest-first default.

Related current SRS requirements are FR-16 (category filtering), FR-17
(keyword search), and FR-18 (discovery sorting). Preserve existing projects,
likes, comments, and access restrictions.

### 2.4 Planned Benchmark Task: Craft Interest Selection

Implement a way for authenticated users to select and update multiple
preferred craft categories and display those selections on their profiles.

The existing profile can already display stored interests; selecting and
updating them is not yet implemented. Related current SRS requirements are
FR-03 (public profile display), NFR-06 (authorization), and NFR-08 (input
validation). The task should preserve existing users and interest records.

The detailed task specification, acceptance criteria, and
shared GitHub Issue require user review and approval before any benchmark run.
Task-specific behavior not defined above remains to be decided; this entry
does not freeze the experiment or approve a particular implementation.

### 2.5 Planned Benchmark Task: Profile Activity History

Provide a profile activity section with separate "Liked Projects" and
"Comments" tabs. Show the profile owner's liked published projects with links
to the projects. Show the owner's comments with their text, date, and links
to the related projects. Sort each tab from newest to oldest.

The activity history is accessible only to the authenticated profile owner.
Existing comment visibility on project pages remains unchanged. Preserve
existing projects, likes, comments, and project access restrictions. Related
current SRS requirements are FR-03 (public profile), FR-20 (likes), and
FR-21 (comments).

### 2.6 Planned Benchmark Task: Draft Creation

Implement saving projects as drafts, with only a title required initially,
and allow owners to edit and publish them. Drafts must be accessible only to
their owner; publication must meet the cover and material requirements in
FR-09.

Related current SRS requirements are FR-09 (project creation), FR-10
(editing), FR-15 (ownership), and NFR-06 (authorization). The task should
preserve existing projects and their data.

### 2.7 Task Preparation

The five topics above are a task backlog, not a fully approved benchmark set.
TASK-0001 (Follower and Following Lists) is the only topic in this list with
an approved detailed specification and shared Issue (#4). The other four
topics remain drafts; each needs its own user-approved specification,
acceptance criteria, and shared GitHub Issue before it can be run.

For each approved task, all candidates must start from the same frozen base
commit and equivalent isolated fixtures. Do not make a candidate's unreviewed
output another candidate's starting point. Follow BR-NFR-09 and the
[project protocol](benchmark-protocol.md#b-isolation-and-invocation-readiness)
for workspace setup and invocation preflights. Pilot runs receive pilot-only
scores but are excluded from final benchmark comparisons, model averages,
rankings, and winner selection.
The limits and completion requirements in BR-NFR-06 through BR-NFR-08 apply
to every task. For TASK-0001, use the frozen experiment manifest as the
source for the task-specific run parameters, run status, and verification
limitations.

## 3. Evaluation Methodology Baseline

### 3.1 Roles and Evaluator

The Coding model is the independent variable. Host and PM procedures remain
fixed. Quality is a fixed evaluator, not another candidate being compared.

The selected evaluator for scored tasks is **Kimi K3.1 Pro**
(`github-copilot/kimi-k3.1-pro`, Moonshot AI), outside the five Coding candidates'
Anthropic, OpenAI, and Google model families. This avoids direct self-review
and may reduce within-family bias, but does not eliminate reviewer judgment
bias. Use the same evaluator model, review prompt, rubric, and evidence format
for every anonymized candidate. On December 18, 2026, the owner approved this
replacement after `github-copilot/kimi-k3` became unavailable. Pilot records
retain the original evaluator and must not be compared as equivalent reviews.
Freeze the exact Quality model/provider ID and prompt/rubric versions before
scored runs.

### 3.2 Reported Measures

Report the following for each task where applicable:

1. **Token and cost efficiency:** Input/output tokens and financial cost per
   task, when actual telemetry is available.
2. **Time efficiency:** Coding wall-clock time from the initial prompt through
   the final response and decision not to request another correction, or the
   run limit; exclude later independent checks and UAT. Compare with the
   fastest verified Coding duration for the same task regardless of acceptance.
3. **Task success:** Whether the task's approved acceptance criteria pass
   without manual code correction. Check results serve as evidence for those
   criteria.
4. **Iteration count:** Corrective prompt rounds needed to reach acceptance.
5. **Quality findings:** Number and severity of AI-reported findings; do not
   imply they are independently verified or necessarily introduced defects.
6. **Code quality and architecture:** TypeScript safety, separation of
   concerns, and adherence to project conventions.
7. **Maintainability:** Readability, modularity, and ease of extension.
8. **Traceability:** Completeness of task references, prompt history, and
   evaluation evidence.
9. **Human selection:** Final user-selected candidate and run, selection
   rationale, and whether the choice matches the weighted-score winner. Report
   outside the weighted score.

### 3.3 Weighted Score

The weighted comparison is out of 100 points. Task success, combined code
quality and maintainability, AI Quality findings, time efficiency, and
corrective iterations have maximum weights of 35, 25, 15, 15, and 10 points,
respectively. A verified failure of an acceptance criterion at final evaluation,
after the agreed corrective rounds, yields a total of 0 only if the run's
duration is verified; otherwise the total is `unknown` and the failure remains
recorded.

Infrastructure-blocked or insufficiently evidenced runs shall be reported as
`unknown`, not assumed to be failures. Token/cost and traceability remain
separate reporting measures. The [approved scorecard](benchmark-scorecard.md)
specifies conversion and repetition aggregation rules. Freeze its version and
task-specific inputs before scored runs.

## 4. Run Records and Traceability

Each implementation run should have an immutable record. Store shared task
and experiment configuration once in the experiment manifest. Record:

- Task identifier and title
- Candidate label and unique run ID
- Shared GitHub Issue number and URL
- Relevant ELCE SRS requirement IDs
- Prompt supplied to the agent
- Agent/tool, provider, and exact model ID/version
- Fixed Quality evaluator model/provider ID and review prompt/rubric version
- Anonymized AI Quality findings and severities, final selected candidate and run ID,
  score-winner match/mismatch, selection rationale, and integration approval
- Neutral run branch name and pull request URL, when published
- Start and end time
- Token and cost data, where available
- Build, lint, and test outcomes
- Corrective iteration count
- Defects found and their severity
- Acceptance decision
- Relevant screenshots or logs

## 5. Execution Records

The [project protocol](benchmark-protocol.md) defines the pilot and scored-run
procedure. For TASK-0001, the owner confirmed approval of the task acceptance
criteria and shared GitHub Issue #4 on December 19, 2026. Its experiment
manifest freezes the task inputs, base, models, scorecard, and run limits.
Freezing the manifest does not assert that every runtime preflight passed;
unverified conditions remain explicit limitations and must not be reported as
verified.
