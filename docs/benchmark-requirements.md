# Benchmark Requirements and Protocol

**Document Version:** 0.6<br>
**Date:** November 20, 2026  
**Status:** Benchmark-process baseline, pilot topic, and planned task topics recorded; detailed task, pilot execution, and scored-benchmark requirements remain to be decided.

## 1. Purpose and Scope

This document separates the AI coding-model comparison methodology from the
ELCE product requirements in the [ELCE SRS](ELCE_SRS_v1.md). It carries forward
the benchmark-process requirements and evaluation framework previously
included in SRS v1.10. It does not define the new functional requirements
needed to operate the pilot or scored benchmark; those will be specified and
approved separately.

The ELCE SRS remains the source of product requirements. A benchmark task may
reference relevant ELCE requirement IDs, but the benchmark's models, runner,
records, isolation, and review workflow are not ELCE product functionality.

## 2. Existing Benchmark-Process Requirements

The following requirements were moved from SRS v1.10 NFR-16 through NFR-20.
They use separate `BR-NFR` identifiers to distinguish benchmark-process
requirements from ELCE product requirements.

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
- **BR-NFR-05 — Human Review and Selection Traceability:** The same human
  reviewer shall audit each candidate's anonymized Quality findings before
  model identities are revealed and record each finding's disposition and
  evidence. After unblinding, the user shall record the selected candidate,
  weighted-score winner, whether they match, selected implementation `run_id`,
  selection rationale, and explicit integration approval. Report these human
  decisions separately from the weighted model score; only verified defects
  count toward its defect component.

### 2.1 Pilot Task: Comment Character Counter

As an unscored pilot, add a live character counter to the project detail
comment field, showing the existing 500-character limit. The counter updates
as the user types and resets when a comment is successfully submitted.
Preserve the existing comment submission behavior.

The pilot is separate from the scored tasks. Use it to verify model access,
actual child-session model selection, isolation, checks, and the fixed Quality
review workflow before scored runs. The detailed pilot task and execution
requirements, checks, pass criteria, and failure handling require review and
approval; choosing the topic alone does not establish pilot readiness.

### 2.2 Planned Benchmark Task: Craft Interest Selection

Implement a way for authenticated users to select and update multiple
preferred craft categories and display those selections on their profiles.
This task was moved out of the ELCE SRS (formerly FR-06) for benchmark use.

The existing profile can already display stored interests; selecting and
updating them is not yet implemented. Related current SRS requirements are
FR-03 (public profile display), NFR-06 (authorization), and NFR-08 (input
validation). The task should preserve existing users and interest records.

The detailed task specification, acceptance criteria, verification plan, and
shared GitHub Issue require user review and approval before any benchmark run.
Task-specific behavior not defined above remains to be decided; this entry
does not freeze the experiment or approve a particular implementation.

### 2.3 Planned Benchmark Task: Liked Project History

Provide a profile section where authenticated users can view their previously
liked projects, with links to those projects. This is part of the former
FR-08, moved out of the ELCE SRS for benchmark use.

Related current SRS requirements are FR-03 (public profile) and FR-20 (likes).
Preserve existing projects, likes, and access restrictions.

### 2.4 Planned Benchmark Task: Comment History

Provide a profile section where authenticated users can view their previously
posted comments, with links to the related projects. This is the other part of
the former FR-08.

Related current SRS requirements are FR-03 (public profile) and FR-21
(comments). Preserve existing projects, comments, and access restrictions.

### 2.5 Planned Benchmark Task: Follower and Following Lists

Make the follower and following counts on a person's profile clickable so
that users can view the corresponding lists of people.

Related current SRS requirements are FR-03 (public profile counts) and FR-07
(following and unfollowing). The task should preserve existing follow
relationships, counts, and follow/unfollow functionality.

List visibility and other task-specific behavior remain to be decided. The
detailed task specification, acceptance criteria, verification plan, and
shared GitHub Issue require user review and approval before any benchmark run.
This entry does not freeze the experiment or approve a particular implementation.

### 2.6 Planned Benchmark Task: Draft Creation

Implement saving projects as drafts, with only a title required initially,
and allow owners to edit and publish them. Drafts must be accessible only to
their owner; publication must meet the cover and material requirements in
FR-09. This is part of the draft and unpublishing topic moved out of the ELCE
SRS, including the former FR-12.

Related current SRS requirements are FR-09 (project creation), FR-10
(editing), FR-15 (ownership), and NFR-06 (authorization). The task should
preserve existing projects and their data.

### 2.7 Planned Benchmark Task: Unpublishing

Allow project owners to unpublish published projects by returning them to
draft status. The resulting drafts must remain accessible only to their owner
and retain their project data. This task depends on a draft-capable baseline.

Related current SRS requirements are FR-10 (editing), FR-15 (ownership), and
NFR-06 (authorization).

### 2.8 Planned Benchmark Task: Save and Unsave Projects

Allow authenticated users to save and unsave published projects to a personal
collection. Prevent duplicate saved-project records for the same user and
project. This covers the former FR-22 and the saved-project part of FR-24,
moved out of the ELCE SRS for benchmark use.

Related current SRS requirements are FR-09 (project creation) and NFR-06
(authorization). Preserve existing users, projects, and saved-project records.

### 2.9 Planned Benchmark Task: Saved Project Collection

Provide a dedicated profile section where authenticated users can view their
saved projects. This covers the former FR-23. Preserve existing users,
projects, saved-project records, and access restrictions. This task depends on
saved-project data in its baseline or fixtures.

Related current SRS requirements are FR-03 (public profile), FR-09 (project
creation), and NFR-06 (authorization).

### 2.10 Task Preparation and Dependencies

The eight topics above are task drafts, not approved detailed specifications.
For each task, the specification, acceptance criteria, verification plan,
and one shared GitHub Issue require user review and approval before any
benchmark run. Undefined task-specific behavior remains to be decided.

For each task, all candidates must start from the same frozen base commit and
equivalent isolated fixtures. In particular, unpublishing requires a shared
draft-capable baseline, and the saved collection requires equivalent existing
saved-project data. Plan and approve those prerequisites before the affected
task runs; do not make a candidate's unreviewed output another candidate's
starting point. Pilot outcomes are not scored or included in benchmark results.

## 3. Evaluation Methodology Baseline

### 3.1 Roles and Evaluator

The Coding model is the independent variable. Host and PM procedures remain
fixed. Quality is a fixed evaluator, not another candidate being compared.

The selected evaluator is **Kimi K3**
(`github-copilot/kimi-k3`, Moonshot AI), outside the five Coding candidates'
Anthropic, OpenAI, and Google model families. This avoids direct self-review
and may reduce within-family bias, but does not eliminate reviewer judgment
bias. Use the same evaluator model, review prompt, rubric, and evidence format
for every anonymized candidate. Verify account access and the actual evaluator
model in the pilot. Obtain user approval and disclose any replacement rather
than silently switching models. Freeze the exact Quality model/provider ID and
prompt/rubric versions before scored runs.

### 3.2 Reported Measures

Report the following for each task where applicable:

1. **Token and cost efficiency:** Input/output tokens and financial cost per
   task, when actual telemetry is available.
2. **Time efficiency:** Wall-clock time from initial prompt to accepted result.
3. **Task success:** Whether agreed build, lint, test, or smoke-test criteria
   pass without manual code correction.
4. **Iteration count:** Corrective prompt rounds needed to reach acceptance.
5. **Defect rate:** Number and severity of introduced syntax, runtime, visual,
   or integration defects.
6. **Code quality and architecture:** TypeScript safety, separation of
   concerns, and adherence to project conventions.
7. **Maintainability:** Readability, modularity, and ease of extension.
8. **Traceability:** Completeness of task references, prompt history, and
   evaluation evidence.
9. **Human validation and selection:** Blind dispositions of Quality findings,
   final user-selected candidate and run, selection rationale, and whether the
   choice matches the weighted-score winner. Report outside the weighted score.

### 3.3 Weighted Score

The weighted comparison is out of 100 points. Task success, code quality,
maintainability, introduced defects, time efficiency, and corrective
iterations have maximum weights of 35, 25, 15, 15, and 10 points,
respectively. A verified failure of a mandatory acceptance criterion or check
at final evaluation, after the agreed corrective rounds, yields a total of 0
for that run.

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
- Anonymized human finding dispositions, final selected candidate and run ID,
  score-winner match/mismatch, selection rationale, and integration approval
- Neutral run branch name and pull request URL, when published
- Start and end time
- Token and cost data, where available
- Build, lint, and test outcomes
- Corrective iteration count
- Defects found and their severity
- Acceptance decision
- Relevant screenshots or logs

## 5. Requirements to Define Separately

No new functional requirements are established here for:

- **Pilot execution:** its required capabilities, inputs, outputs, checks,
  pass criteria, and failure handling.
- **Scored benchmark execution:** its required runner or manual controls,
  run limits, evidence collection, blinding, and result publication.

These requirements shall be proposed, reviewed, and approved before the pilot
or scored benchmark that depends on them. This document's existing process
requirements do not by themselves establish that the pilot or benchmark is
ready to run.
