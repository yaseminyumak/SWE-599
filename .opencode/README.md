# OpenCode AI Coding Benchmark

This repository contains the instructions and configuration for a task-by-task
coding benchmark.

## Components

- `host`: coordinates the workflow and user approvals.
- `pm`: prepares a bounded task and acceptance criteria and creates the
  approved shared GitHub Issue.
- `coding`: implements an approved task in an isolated candidate worktree.
- `quality`: fixed evaluator; reviews each anonymized coding candidate against
  the same task and rubric. Quality itself is not a benchmark candidate.
- `sonar-review`: reviews the candidate's Sonar evidence when available.
- [benchmark-instructions.md](benchmark-instructions.md): benchmark fairness
  rules and task lifecycle, loaded through [opencode.jsonc](../opencode.jsonc).
- [Benchmark Requirements and Protocol](../docs/benchmark-requirements.md):
  benchmark-process requirements and evaluation methodology, separate from the
  ELCE product requirements in the SRS. It also lists the planned craft
  interest selection task, whose detailed specification still requires approval.
- [Project Protocol](../docs/benchmark-protocol.md): shared rules and pilot
  preparation, execution gates, evidence and failure handling.

## Shared Project Instructions

OpenCode loads this guide and
[benchmark-instructions.md](benchmark-instructions.md) through
[opencode.jsonc](../opencode.jsonc).

Follow the repository's existing architecture and conventions. Do not impose
a new architecture or technology without a task requirement. Prefer the
smallest sufficient implementation, preserve unrelated user changes, and
never commit secrets, credentials, tokens, or local environment files. Do not
merge, cherry-pick, reset, push, or alter the user's main branch without
explicit approval.

### Next.js Version Guidance

This project uses a Next.js version with breaking changes. Before writing code,
read the relevant guide in `node_modules/next/dist/docs/` for the installed
version and heed its deprecation notices. In a monorepo, resolve the `next`
package from the application directory where it is installed rather than
assuming it is visible from the repository root.

Next.js may generate a root `AGENTS.md` during `next dev`. The guidance in this
section is the project's maintained source for OpenCode; the generated file is
not part of OpenCode's configured instructions.

## Getting started

From the repository root, start OpenCode:

```bash
opencode
```

In OpenCode, use `/connect` to connect a provider and `/models` to select an
available model. The project configuration selects `host` by default for new
sessions. To inspect the installed version, agents, and available models:

```bash
opencode --version
opencode debug agents
opencode models
```

Use the exact model IDs available in your own setup and record them for each
candidate. The five selected candidates and their IDs are listed in the
[progress report](../docs/progress-report.md#31-opencode-workflow-and-candidates).
Model availability, permissions, and billing depend on the provider and account.
Configure the selected IDs during preparation.
The fixed Quality evaluator for scored tasks is `github-copilot/kimi-k3.1-pro`
(Kimi K3.1 Pro by Moonshot AI), a model family outside the five candidates.
This avoids direct self-review and may reduce within-family bias; it does not
eliminate reviewer judgment bias. The owner approved this replacement on
December 18, 2026; the pilot retains its original Kimi K3 records. A standalone
probe of the replacement succeeded.

The progress report was submitted on November 21, 2026. The final project
submission deadline is December 20, 2026, 23:59; the in-person poster
presentation and demo are December 21, 2026, 19:00. The original November
pilot and benchmark windows are superseded. The compressed working schedule is:

- **December 5–6:** Approve the pilot task and Issue; prepare local workspaces
  and complete account/model child-session preflights.
- **December 7–8:** Run and evaluate the pilot after required task and model
  preflights; document any unverified network/OS boundaries as limitations.
- **December 9:** Approve and freeze the scored task set, Issues, baselines,
  acceptance criteria, and run limits.
- **December 9–11:** Run the approved scored benchmark and collect reviews and
  evidence.
- **December 12:** Finish scoring, analysis, report, and final
  verification.
- **December 14–20:** Prepare and rehearse the poster and demo.

These compressed target dates are historical planning targets, not claims of
readiness or completion. TASK-0001 is the only scored task with an approved
specification and shared Issue; the broader proposed-topic backlog is not an
approved multi-task set. The TASK-0001 manifest records its frozen scope and
recorded run status. Candidate-a completed with verification blockers; the
remaining candidate runs and Quality reviews have not started. Do not infer
that the whole backlog is approved or that freezing a manifest means a run is
ready to start.

## Preparation

Use the existing agent instructions for setup, checks, and record collection.
Before the pilot:

- [ ] Draft bounded benchmark tasks, SRS requirement IDs and acceptance
      criteria, and proposed limits. Plan one run per model per task, with at
      most one corrective prompt and a 30-minute wall-clock limit per run.
      Finalize the task-specific run parameters after the pilot and freeze
      them before scored runs.
- [ ] Record the selected model IDs. Before pilot and scored runs, verify
      account access and actual child-session selection for each Coding model
      and the fixed Quality evaluator. Set the Coding model explicitly in each
      isolated config and set the fixed Quality model in its separate profile.
      Verify effective Coding and Quality agents with `opencode debug agents`,
      launch through Host as child sessions, and record parent/child session
      IDs, observed models, and preflight outcomes.
- [ ] Prepare five separate workspaces from the frozen base using Git
      worktrees or clean copies. Give each its own SQLite database and
      `data/uploads/` folder initialized from the same approved seed and
      fixtures. Never access or modify the working database or uploads. Keep
      mutable state, permissions, dependencies, tools, and instructions
      equivalent across candidates. Perform a lightweight check of workspace
      path, working directory, data locations, and non-sensitive fixture
      presence; hash comparisons are not required.
- [ ] Keep candidate labels neutral and use
      `benchmark/<TASK-ID>/<candidate-id>/<run-id>` for run branches. Docker
      containers and credential brokers are optional. Network/OS boundary
      verification is a documented limitation, not a launch gate.
- [ ] Verify the same build, lint, and applicable test or smoke-test commands,
      and decide how their outputs and exit codes will be saved.
- [ ] Prepare the pilot procedure and record-collection process. During the
      pilot, PM drafts the disposable task and Issue for user approval.
      After preparation and approval, use the pilot to exercise workspace
      setup, invocation, checks, review flow, and records. Keep credentials out
      of prompts, source, logs, and exports; inspect and redact transcripts
      before retaining or sharing them. Do not count pilot results as benchmark
      results.

Document pilot outcomes and scores; exclude pilot results from the
final benchmark comparison. The submission and presentation deadlines above
are fixed; complete the approved benchmark and report before submission.

## Benchmark workflow

User-provided snapshots, including screenshots and data snapshots, are not used
at any benchmark stage. Use independent evidence; snapshots of unknown
provenance are not usable. Independently generated snapshots are permitted when
they do not contain or derive from user-provided snapshots.

1. Ask Host to inspect the project and have PM draft one bounded task with
   valid SRS requirement IDs, testable acceptance criteria, and task-specific
   checks. PM also prepares the GitHub Issue title and body.
2. The user reviews and approves the task, checks, and Issue content. Host delegates
   creation of one GitHub Issue to PM, which uses `gh issue create` with
   approved shell permission and returns its URL and number. That same Issue
   describes the task shared by all model candidates; do not create a separate
   task Issue per model.
3. Before candidate runs for a task, freeze the Issue content/version, exact
   base commit, scorecard version, Coding model IDs, fixed Quality evaluator
   `github-copilot/kimi-k3.1-pro`, prompt/rubric versions, OpenCode version,
   permissions, commands, and environment. For the pilot, follow the
   [project protocol](../docs/benchmark-protocol.md); use it to validate the
   invocation and estimate task-specific limits. For scored tasks, freeze
   the one-run, one-correction and 30-minute limits, timing comparison rule, and
   input/output budgets before any scored run. If task requirements change,
   update the Issue and obtain approval; all affected candidates must receive
   the same revision.
4. Prepare a separate worktree or clean checkout for each run from the same
   base commit, with its own SQLite database and `data/uploads/` folder seeded
   from the same approved fixtures. Do not use the working database or uploads.
   Give Coding a neutral candidate ID, unique run ID, and branch name:
   `benchmark/<TASK-ID>/<candidate-id>/<run-id>` (for example,
   `benchmark/TASK-0001/candidate-a/run-01`).
5. Coding verifies the checkout is clean and at the recorded base commit,
   creates only its assigned branch, implements the task, runs the agreed
   checks, and commits its result on that branch. It must not push, merge, or
   access another candidate's work.
6. Give all candidates the identical approved Issue/task and Coding
   instructions. Keep each candidate's workspace, changes, logs, and results
   separate. Do not publish branches or PRs while candidate runs are in
   progress.
7. Run the same available acceptance checks, build, lint, and tests for each
   candidate. Record missing checks or measurements rather than estimating them.
8. Prepare a separate neutral review bundle for each frozen change. Before
   sending it to Quality, remove candidate/model/provider identity, branch,
   commit and PR references, author metadata, timing, token/cost data, and
   candidate-specific logs. Preserve repository-relative source paths and
   task/test evidence. Keep the identity mapping in Host-only records. If
   identifying information cannot be removed without altering task-relevant
   code or evidence, stop and record the review as compromised instead of
   presenting it as blind. Use a fresh review session and the same fixed
   Quality model, prompt, and rubric for each candidate.
9. After all Quality reviews are frozen, record and score every AI-reported
   finding at its reported severity. No human finding audit is required; do not
   describe findings as independently verified defects. Disclose possible
   overlap with Quality dimension scores.
10. After candidate runs and Quality reviews are frozen,
    Host asks the user for approval to publish neutral run branches and open
    one PR per run, each linked to the shared Issue. Do not push or open PRs
    without that approval. Do not put model/provider names in branch names,
    PR titles, descriptions, or review inputs.
11. Present the results, PR links, and model identities to the user.
    Record the selected model/candidate and run, weighted-score winner, whether
    they match, selection rationale, and explicit integration approval. Merge
    only the selected run's PR after approval, then run regression checks and
    close the shared Issue through the selected PR or Host.

The [weighted score framework](../docs/progress-report.md#33-weighted-score) defines
the agreed weights and mandatory acceptance gate. The
[approved scorecard](../docs/benchmark-scorecard.md) specifies conversion and
aggregation rules and includes a recording template. Freeze its version
and record the timing comparison rule, checks, limits, and timeout policy
before any benchmark runs. Record the one-run and one-correction limits as well as the
fixed Quality model ID/version and review prompt/rubric version. Quality
performs the blind review; Host reports the score breakdown and raw evidence
separately.

### Experiment records

For the pilot, use the separate
[pilot record layout](../docs/benchmark-protocol.md#pilot-record-layout). The
following procedure and template apply to scored experiments.

Keep the approved task and one immutable result record per candidate run under
`.benchmark/` or a user-approved storage location, following the layout in
[host.md](agents/host.md). Give every run a unique `run_id` and a fresh
checkout of the same base commit. Save the frozen experiment configuration in
one manifest and preserve chronological prompts, responses, raw check output
and exit codes, corrective iterations, timestamps, human interventions, and
supporting evidence. Keep candidate-to-model mapping outside the blind review
bundles. Do not record secrets.
Mark unavailable measurements as `unknown`.

### Run-record procedure

1. After the pilot, freeze one experiment manifest with task/Issue and base
   commit, model IDs, run count, target and hard time limits, correction limit,
   common token/output budget, commands, environment, and prompt/rubric
   versions. Record a value as `unknown` if the provider does not expose it.
2. Before each run, create a new isolated checkout at the frozen base commit
   and assign a unique candidate label, `run_id`, and branch using
   `benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Do not reuse a previous
   run's edited checkout or session. Record each candidate/run/branch mapping
   in the frozen manifest.
3. Record start/end timestamps, prompt and response history, corrective
   prompts, human interventions, final commit, every check's command/exit code
   and raw output, and any provider-reported token/cost data in that run's
   result record. Capture the child-call, observed return, correction, and
   final-decision timestamps automatically through the Harness; never derive timing from model/subagent summaries
   or screenshots. `duration_source` must be `harness_timer` for a verified
   reading or an explicit unverified reason. Never infer missing telemetry.
4. Preserve the raw run records. Build the comparison table from those records
   only after all scored runs and blind reviews are complete. Keep the mapping
   and final selection in the experiment manifest/report, not in review
   bundles.

The following is a starting template for each candidate result. Replace
placeholders with observed values; preserve separate raw check outputs under
`test-results/` and the anonymized review under `quality/` as described in
[host.md](agents/host.md). Record the approved task and shared run configuration
in the corresponding task and experiment files.

```json
{
  "task_id": "<task-id>",
  "github_issue": {
    "number": "<issue-number>",
    "url": "<issue-url>"
  },
  "experiment_id": "<experiment-id>",
  "candidate_id": "<neutral-candidate-id>",
  "run_id": "<run-01>",
  "branch_name": "benchmark/<TASK-ID>/<candidate-id>/<run-id>",
  "pull_request_url": "unknown",
  "requirement_ids": ["<SRS-id>"],
  "task_version_or_hash": "<version-or-hash>",
  "base_commit": "<commit-sha>",
  "model_id": "<provider/model-id>",
  "model_selection_evidence": "unknown",
  "quality_evaluator_model_id": "github-copilot/kimi-k3.1-pro",
  "quality_prompt_version": "<version-or-hash>",
  "quality_rubric_version": "<version-or-hash>",
  "opencode_version": "<version>",
  "environment_permissions_limits_and_commands": "<record-or-reference>",
  "started_at": "<timestamp-with-timezone-or-null>",
  "ended_at": "<timestamp-with-timezone-or-null>",
  "start_ts": "<timestamp-with-timezone-or-null>",
  "end_ts": "<timestamp-with-timezone-or-null>",
  "duration_s": "null-or-positive-number",
  "duration_source": "harness_timer or unverified: <one-line-reason>",
  "timing_boundary_uncertainty_s": "null-or-number",
  "timing_evidence_scope": "candidate_accessible_handshake or unverified",
  "parent_session_id": "<parent-session-id-or-unknown>",
  "child_session_id": "<coding-child-session-id-or-unknown>",
  "iterations": "<corrective-round-count-or-unknown>",
  "commit_hash": "<commit-sha-or-unknown>",
  "lint": "<pass-fail-not_run-unknown>",
  "build": "<pass-fail-not_run-unknown>",
  "test": "<pass-fail-not_run-unknown>",
  "sonar": "ran_clean|ran_with_findings|failed_to_start|unreachable|timed_out|not_run",
  "sonar_status": "ran_clean|ran_with_findings|failed_to_start|unreachable|timed_out|not_run",
  "quality_score": "null-or-number",
  "findings": "null-or-findings-list",
  "total_score": "null-or-number",
  "elapsed_time": "unknown",
  "prompt_and_response_history": "<chronological-record-reference>",
  "corrective_iterations": "unknown",
  "human_interventions": "<record-or-none>",
  "input_tokens": "unknown",
  "output_tokens": "unknown",
  "cost": "unknown",
  "acceptance_and_check_results": "<statuses-exit-codes-and-output-references>",
  "quality_findings": "<AI-reported-findings-severity-or-none>",
  "quality_review": "<anonymized-review-reference-or-unknown>",
  "human_quality_finding_audit": "not_required",
  "acceptance_decision": "unknown",
  "weighted_score": "unknown",
  "score_breakdown_and_method": "<record-or-unknown>",
  "limitations": "<record-or-none>"
}
```

Record the experiment's final human selection outside individual run records
in `manifest.json` or the final report: selected candidate/model, highest
weighted-score candidate/model, whether they match, the selected implementation
`run_id`, decision rationale, and explicit integration approval. Human review
dispositions and the final selection are required reported outcomes, not
additional points in the weighted score.

Keep model identities, usage and cost data, other candidates' results, and
identifying metadata out of Quality inputs until its blind reviews are frozen.
The owner's audit is not blind. Do not copy credentials or other secrets into
records or review materials.

### Local data and candidate runs

Use separate Git worktrees or clean copies for the five candidates. Initialize
each workspace's SQLite database and `data/uploads/` from the same approved,
non-sensitive seed and fixtures. Keep these paths distinct from the working
database/uploads and from every other active candidate. Keep dependencies,
permissions, tools, and instructions equivalent, and do not copy credentials
or commit local environment files.

Docker containers and credential brokers may be used, but are not required.
No container, bind-mount, sentinel, or fixture-hash comparison proof is a
readiness gate. Record a brief path/working-directory and fixture-presence
sanity check. If network or OS-level isolation has not been verified, report
that limitation without treating it as a pass or a launch blocker. Protect
credentials regardless of the chosen workflow.

## Sonar analysis

Use the shared [Sonar configuration](../sonar-project.properties) and the
per-candidate scanning procedure in the
[benchmark protocol](../docs/benchmark-protocol.md#d-checks-review-and-evidence).
Run the same scan separately on each frozen candidate commit with a unique
task/candidate/run project key. Use an authorized service and environment
credentials, never credentials in commands or records. If a scan or its
result is unavailable, record the applicable `failed_to_start`, `unreachable`,
`timed_out`, or `not_run` status and explain why.

### Local macOS setup

The configured host uses [compose.yaml](../.benchmark/sonar/compose.yaml)
for separate PostgreSQL and Sonar volumes, not the application database or
uploads. Its proxy listens only on `127.0.0.1:9000`; the Sonar server and
database are on a Docker-internal network. Docker is used here for the Sonar
service, not required for candidate isolation.

On the configured host, start the service from the repository root and load
the scanner environment:

```bash
docker compose --env-file "$HOME/.config/swe599-sonar/database.env" \
  -p swe599-sonar -f .benchmark/sonar/compose.yaml up -d
. "$HOME/.config/swe599-sonar/scanner.env"
```

The macOS ARM64 scanner is installed under
`~/.local/share/swe599-sonar/`. The private configuration directory
`~/.config/swe599-sonar/` contains the generated database, administrator,
and restricted scanner credentials. Keep these owner-only and never include
them in prompts, source, logs, or review exports. The scanner account can
create projects and execute analyses but is not a Sonar administrator.
Access to the Docker daemon or the local user account can still expose service
data; do not treat these as verified OS security boundaries.

For each frozen result, prepare the separate analysis directory described in
the protocol. Keep an archive-based copy outside any other Git checkout and
confirm that the scanner indexed its source and tests; a zero-file scan is
invalid. From that directory, use an isolated scanner cache:

```bash
export SONAR_USER_HOME="$PWD/.sonar-user-home"
sonar-scanner -Dsonar.projectKey=swe599-TASK-0001-candidate-a-run-01
```

The project key above is an example; change it for every task/candidate/run.
Per-candidate runs must set `sonar_status` to exactly `ran_clean`,
`ran_with_findings`, `failed_to_start`, `unreachable`, `timed_out`, or
`not_run`. Record raw scanner/API logs and issue counts. For any status other
than `ran_clean` or `ran_with_findings`, set Sonar finding/deduction fields to
`evidence_unavailable` and leave the combined Quality and findings scores
unknown; never convert missing evidence to zero findings.
The scanner submission and the server's completed analysis and Quality Gate
are separate results. To avoid unrecorded resource contention during timed
Coding runs, stop the service when it is not being used for checks:

```bash
docker compose --env-file "$HOME/.config/swe599-sonar/database.env" \
  -p swe599-sonar -f .benchmark/sonar/compose.yaml stop
```

Stopping preserves the Sonar and PostgreSQL volumes. Restart with the `up`
command above; do not remove volumes containing benchmark analysis records.

## References

- [OpenCode agents](https://opencode.ai/docs/agents/)
- [OpenCode configuration](https://opencode.ai/docs/config/)
- [OpenCode CLI](https://opencode.ai/docs/cli/)
- [OpenCode models](https://opencode.ai/docs/models/)
- [OpenCode skills](https://opencode.ai/docs/skills/)
