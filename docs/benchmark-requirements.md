# Benchmark Requirements and Protocol

**Document Version:** 1.11<br>
**Date:** December 20, 2026<br>
**Revision:** Added estimated Coding cost to the weighted comparison. Reordered and resized the benchmark task set from easier to
harder; expanded TASK-0003 to cover difficulty filtering and replaced
TASK-0004 and TASK-0005 with saved-project and draft publishing workflows.<br>
**Status:** Task scope revised. TASK-0001 and TASK-0002 retain their existing
scope and completed run records; revision applies to the remaining task set.

## 1. Purpose and Scope

This document separates the AI coding-model comparison methodology from the
ELCE product requirements in the [ELCE SRS](srs.md). The
[project protocol](benchmark-protocol.md) specifies the pilot and scored-run
workflow. Task-specific criteria and execution inputs are approved and frozen
in the corresponding shared task Issue. Record run-specific configuration and
evidence with the candidate run; a separate approved manifest is not required.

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
- **BR-NFR-11 — Cross-Task Workspace Isolation:** Candidate workspaces shall
  contain no benchmark prompts, diffs, logs, reviews, scores, diagnostics,
  fixtures, or result records belonging to another task or historical pilot.
  Exclude `.benchmark/pilot/`, prior `.benchmark/experiments/`, and any other
  task-specific benchmark history before launch. If the frozen base commit
  contains those records, use clean copies that exclude them rather than
  ordinary Git worktrees. Verify the exclusion and record the method. Exposure
  to different-task or historical benchmark information is contamination and
  an infrastructure issue; it shall be recorded as `blocked` or `unknown`, not
  as a model failure.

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

### 2.2 TASK-0001: Open Commenter's Profile (XS)

On a project detail page, make each comment author's name link to that
author's existing public profile. Do not change comment content, order, or
visibility.

Acceptance criteria:

- **AC-1:** Each rendered comment author's name links to the profile identified
  by that comment's author ID.
- **AC-2:** Following the link opens the correct profile; the comment text and
  displayed date remain unchanged.

Related SRS requirements: FR-03 (public user profile), FR-21 (comments).

### 2.3 TASK-0002: Delete Own Comment (S)

Allow an authenticated user to delete their own comment from a project detail
page. Comment moderation and deleting comments owned by other users are out of
scope.

Acceptance criteria:

- **AC-1:** An authenticated user sees a delete control only for their own
  comments.
- **AC-2:** The server permits deletion only when the authenticated user owns
  the comment; unauthenticated and non-owner requests are rejected.
- **AC-3:** After successful deletion, the comment disappears and the displayed
  comment count is updated. Other comments remain unchanged.

Related SRS requirements: FR-21 (comments), FR-26 (comment ownership),
NFR-06 (authorization).

### 2.4 TASK-0003: Show Difficulty on Project Cards (M)

Show each published project's difficulty on its discovery card and add a
difficulty filter using the existing easy, medium, and hard values. Preserve
the existing keyword search, category filter, and sorting behavior.

Acceptance criteria:

- **AC-1:** Cards show the Turkish labels "Kolay", "Orta", or "Zor" for
  `easy`, `medium`, or `hard`, respectively, and omit the label when difficulty
  is absent or unsupported.
- **AC-2:** Selecting a difficulty shows only matching published projects and
  works together with the existing keyword search, category filter, and sort.
- **AC-3:** Clearing the difficulty filter restores the unfiltered results, and
  cards remain navigable to the same project detail page.
- **AC-4:** The difficulty label and filter follow the existing page's visual
  language: use the same card padding, typography, border radius, muted colors,
  focus states, and responsive layout as adjacent project metadata and filter
  controls. Labels must be compact, readable, and visually distinct from the
  project title; the layout must not overflow or shift the card on mobile.

Related SRS requirements: FR-09 (optional project difficulty), FR-16 (category
filtering), FR-17 (keyword search), FR-18 (published-project listing and
sorting).

### 2.5 TASK-0004: Save and View Saved Projects (M+)

Allow an authenticated user to save or unsave published projects and view their
saved projects from a private section of their own profile. Other users must
not be able to view or modify that saved-project list.

Acceptance criteria:

- **AC-1:** An authenticated user can save and unsave a published project; the
  same user-project pair cannot be saved twice, and repeated requests do not
  corrupt the persisted state.
- **AC-2:** The server rejects unauthenticated save requests and prevents a
  user from creating or deleting another user's saved-project records.
- **AC-3:** The card and detail page display an accurate saved/unsaved state
  immediately after a successful action, without losing the project's other
  interactive state.
- **AC-4:** The owner sees saved published projects in a private "Kaydedilenler"
  section of their profile; another user's profile omits this section, and
  unpublished or deleted projects are not listed.
- **AC-5:** The save control uses the existing card and detail-page visual
  language, remains keyboard accessible and touch-friendly, provides visible
  saved and unsaved states, and presents responsive loading, error, and empty
  states without layout shift.

Related SRS requirements: FR-03 (public profile), FR-13 (project detail),
NFR-06 (authorization), NFR-09 (data exposure), NFR-11 (keyboard access),
NFR-14 (accessible feedback), NFR-15 (touch usability).

### 2.6 TASK-0005: Save Draft, Publish and Unpublish Project (L)

Allow an authenticated project owner to save incomplete projects as drafts,
publish a valid project, and move a published project back to draft status.
Drafts must remain private while published projects remain visible in discovery
and public profiles.

Acceptance criteria:

- **AC-1:** An authenticated user can create a project directly as a draft and
  later edit that draft. A draft can omit publication-only fields, but its
  existing content is persisted without loss.
- **AC-2:** A project can be published only when it satisfies all existing
  publication requirements. Invalid publication attempts return explicit
  validation errors and leave the persisted draft unchanged.
- **AC-3:** Only the owner can save, publish, or unpublish a project.
  Unauthenticated and non-owner requests are rejected by the server, and
  invalid state transitions do not partially update the project.
- **AC-4:** Drafts are visible only to their owner and do not appear in
  discovery, other users' public profiles, or direct public project responses.
  Published projects retain the existing discovery and detail behavior.
- **AC-5:** The owner can move a published project back to draft status and is
  warned before an action that changes public visibility. The returned state
  and profile/discovery listings are consistent after reload.
- **AC-6:** "Taslak olarak kaydet", "Yayınla", and "Yayından kaldır" actions use
  the existing form and destructive-action visual language, remain keyboard
  accessible and responsive, and provide clear loading, validation, success,
  error, and confirmation feedback without ambiguous or duplicate controls.

Related SRS requirements: FR-03 (public profile), FR-09 (project creation),
FR-10 (project editing), FR-15 (project ownership), FR-18 (published-project
listing), NFR-06 (authorization), NFR-08 (input validation), NFR-09 (data
exposure).

### 2.7 Task Preparation

The owner selected the five task scopes above as the benchmark task set on
December 20, 2026. The acceptance criteria below are proposed baselines and
must be confirmed in each task's shared GitHub Issue before runs begin. Freeze
each task's complete experiment inputs, including the confirmed criteria. No
shared task Issues, candidate runs, or Quality reviews are recorded yet.

For each approved task, all candidates must start from the same frozen base
commit and equivalent isolated fixtures. Do not make a candidate's unreviewed
output another candidate's starting point. Follow BR-NFR-09 and the
[project protocol](benchmark-protocol.md#b-isolation-and-invocation-readiness)
for workspace setup and invocation preflights. Pilot runs receive pilot-only
scores but are excluded from final benchmark comparisons, model averages,
rankings, and winner selection.
The limits and completion requirements in BR-NFR-06 through BR-NFR-08 apply
to all five tasks. Record task-specific run parameters, outcomes, and
verification limitations in each task's approved records.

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

1. **Token and cost efficiency:** Report tokens and verified estimated Coding
   cost per task. Record actual charges separately when available.
2. **Time efficiency:** Coding wall-clock time from the initial prompt through
   the final response and decision not to request another correction, or the
   run limit; exclude later independent checks and UAT. Compare with the
   fastest verified Coding duration for the same task among successful runs.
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
quality and maintainability, AI Quality findings, time efficiency, cost efficiency and
corrective iterations have maximum weights of 35, 25, 15, 10, 10 and 5 points,
respectively. A verified failure of an acceptance criterion at final evaluation,
after the agreed corrective rounds, yields a total of 0 only if the run's
duration is verified; otherwise the total is `unknown` and the failure remains
recorded.

Infrastructure-blocked or insufficiently evidenced runs shall be reported as
`unknown`, not assumed to be failures. Raw tokens, billed charges and traceability remain
separate reporting measures. The [approved scorecard](benchmark-scorecard.md)
specifies conversion and repetition aggregation rules. Freeze its version and
task-specific inputs before scored runs.

## 4. Run Records and Traceability

Each implementation run should have an immutable record. The shared task
scope and acceptance criteria belong in the approved GitHub Issue. Record
run-specific configuration and evidence with each candidate run; a separate
experiment manifest is not required. Record:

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
procedure. The approved task Issue is the task scope and acceptance record.
Record run parameters, outcomes, and verification evidence with each
candidate run.
The backlog entries in this document do not indicate task approval or run
completion.
