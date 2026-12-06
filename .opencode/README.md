# OpenCode AI Coding Benchmark

This repository contains the instruction and configuration layer for a
task-by-task coding benchmark. It is not an automated benchmark runner.

## Components

- `host`: coordinates the workflow and user approvals.
- `pm`: prepares a bounded task and acceptance criteria and creates the
  approved shared GitHub Issue.
- `coding`: implements an approved task in an isolated candidate worktree.
- `quality`: fixed evaluator; reviews each anonymized coding candidate against
  the same task and rubric. Quality itself is not a benchmark candidate.
- `sonar-review`: reviews results from an existing Sonar setup when available.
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
Model availability, permissions, and billing depend on the provider and account;
listing a model does not verify that it can be run. Configure the selected IDs
during preparation; verify account access and the actual Coding and Quality
child-session models in the pilot, after preparation is complete and before any
measured benchmark run. Do not treat a listed or configured model as verified.
The fixed Quality evaluator is `github-copilot/kimi-k3` (Kimi K3 by Moonshot
AI), a model family outside the five candidates. This avoids direct self-review
and may reduce within-family bias; it does not eliminate reviewer judgment
bias. Verify account access and the actual Quality child-session model during
the pilot. If unavailable, pause and obtain approval before selecting a
replacement.

The progress report was submitted on November 21, 2026. The final project
submission deadline is December 13, 2026, 23:59; the in-person poster
presentation and demo are December 21, 2026, 19:00. The original November
pilot and benchmark windows are superseded. The compressed working schedule is:

- **December 5–6:** Approve the pilot task and Issue; record the zero-additional-
  spend budget evidence; complete network-enabled isolation, model, and check
  preflight.
- **December 7–8:** Run and evaluate the pilot, only if all readiness gates pass.
- **December 9:** Approve and freeze the scored task set, Issues, baselines,
  acceptance criteria, and run limits.
- **December 9–11:** Run the approved scored benchmark and collect reviews and
  evidence.
- **December 12:** Finish human audits, scoring, analysis, report, and final
  verification.
- **December 14–20:** Prepare and rehearse the poster and demo.

These are compressed targets, not claims of readiness or completion. Do not
start scored runs until the pilot passes. The eight proposed benchmark topics
are drafts, not an approved scored task set; confirm the required scope. If it
cannot be completed without weakening the protocol, consult the advisor
immediately rather than omit runs or evidence silently.

## Semi-manual preparation

Use the existing agent instructions with manual setup, checks, and record
collection; do not assume an automated runner exists. Before the pilot:

- [ ] Draft bounded benchmark tasks, SRS requirement IDs and acceptance
      criteria, and proposed limits. Plan one run per model per task, with at
      most one corrective prompt and a 30-minute wall-clock limit per run.
      Apply the USD 0 additional-charge ceiling to all project model and
      verification calls. Finalize the task-specific
      run parameters after the pilot and freeze them before scored runs.
- [ ] Record the selected model IDs and account/usage baseline. Before any
      model call, record the user's approval for use of included Copilot
      credits, verify and record that additional usage is disabled with a
      USD 0 limit, and verify actual child-session model selection during the
      pilot.
- [ ] Prepare equivalent isolated candidate workspaces, databases, uploads,
      fixtures, permissions, and dependencies from the same recorded base.
      Worktrees alone do not prevent access to other candidates' files; prepare
      and document filesystem restrictions. In the pilot, verify that the
      network-enabled model invocation does not expose other candidates,
      working data, or credentials. If isolation cannot be verified, do not
      treat the result as a controlled comparison.
- [ ] Verify the same build, lint, and applicable test or smoke-test commands,
      and decide how their outputs and exit codes will be saved.
- [ ] Prepare the pilot procedure and record-collection process. During the
      pilot, PM drafts the disposable task and Issue for user approval.
      After preparation and approval, use the pilot to verify model invocation,
      actual child-session model selection, network-enabled
      isolation, checks, review flow, and records. Do not claim
      readiness until the pilot passes; do not count pilot results as benchmark
      results.

Document manual steps and pilot-only scores; exclude pilot results from the
final benchmark comparison. The submission and presentation deadlines above
are fixed; complete the approved benchmark and report before submission.

## Benchmark workflow

1. Ask Host to inspect the project and have PM draft one bounded task with
   valid SRS requirement IDs and testable acceptance criteria. PM also prepares
   the GitHub Issue title and body.
2. The user reviews and approves the task and Issue content. Host delegates
   creation of one GitHub Issue to PM, which uses `gh issue create` with
   approved shell permission and returns its URL and number. That same Issue
   describes the task shared by all model candidates; do not create a separate
   task Issue per model.
3. Before candidate runs for a task, freeze the Issue content/version, exact
   base commit, scorecard version, Coding model IDs, fixed Quality evaluator
   `github-copilot/kimi-k3`, prompt/rubric versions, OpenCode version,
   permissions, commands, and environment. For the pilot, follow the
   [project protocol](../docs/benchmark-protocol.md); use it to validate the
   invocation and estimate task-specific limits. For scored tasks, freeze
   the one-run, one-correction and 30-minute limits, target time, and
   input/output budgets before any scored run. If task requirements change,
   update the Issue and obtain approval; all affected candidates must receive
   the same revision.
4. Prepare an isolated checkout for each run from the same base commit. Give
   Coding a neutral candidate ID, unique run ID, and branch name:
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
9. After all Quality reviews are frozen, have the project owner audit the
   anonymized Quality findings for every candidate,
   one candidate at a time. Provide only that candidate's neutral bundle,
   task/criteria, deterministic evidence, and Quality findings. Record each
   finding as confirmed, rejected, modified, or unable to verify. The owner
   has seen the assignment, so the audit is not blind; disclose this limitation.
   Report human review separately from the 100-point model score.
10. After candidate runs, Quality reviews, and human finding audits are frozen,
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
aggregation rules and includes a manual recording template. Freeze its version
and record the 30-minute scoring target, checks, limits, and timeout policy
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
These records must currently be created manually; the scaffold does not
automatically persist them or collect telemetry. Mark unavailable measurements
as `unknown`.

### Manual run-record procedure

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
   result record. Never infer missing telemetry.
4. Preserve the raw run records. Build the comparison table from those records
   only after all scored runs and blind reviews are complete. Keep the mapping
   and final selection in the experiment manifest/report, not in review
   bundles.

The following is a manual starting template for each candidate result. Replace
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
  "quality_evaluator_model_id": "github-copilot/kimi-k3",
  "quality_prompt_version": "<version-or-hash>",
  "quality_rubric_version": "<version-or-hash>",
  "opencode_version": "<version>",
  "environment_permissions_limits_and_commands": "<record-or-reference>",
  "started_at": "<timestamp-with-timezone>",
  "ended_at": "<timestamp-with-timezone-or-unknown>",
  "elapsed_time": "unknown",
  "prompt_and_response_history": "<chronological-record-reference>",
  "corrective_iterations": "unknown",
  "human_interventions": "<record-or-none>",
  "input_tokens": "unknown",
  "output_tokens": "unknown",
  "cost": "unknown",
  "acceptance_and_check_results": "<statuses-exit-codes-and-output-references>",
  "defects": "<findings-severity-or-none>",
  "quality_review": "<anonymized-review-reference-or-unknown>",
  "human_quality_finding_review": {
    "reviewer_label": "<human-reviewer-label>",
    "blind_to_candidate_identity": false,
    "finding_dispositions_reference": "<record with confirmed | rejected | modified | unable_to_verify dispositions>"
  },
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

Git worktrees do not automatically isolate external resources or ignored files.
For this project, each candidate needs its own SQLite database and
`data/uploads/` directory, with equivalent test fixtures. Do not point candidate
worktrees at the working database or upload directory. Set up dependencies,
environment variables, and fixtures equivalently without copying credentials
or committing local environment files.

#### Local Docker preparation

On November 18, 2026, five independent local checkouts were prepared from commit
`e5b88dc6f65ceecbe1845e02dd3c848af209e3f5`, each with its own copied
dependencies, SQLite database, and demo uploads. Their seeded databases had
identical hashes and contained 20 example users and projects. The database and
uploads are demo fixtures, not copies of the working application data.

The following opens a disposable, network-disabled container for one checkout.
Replace the placeholder with that candidate's absolute checkout path:

```bash
docker run --rm -it --network none \
  --mount "type=bind,src=/absolute/path/to/candidate-a,dst=/workspace" \
  --workdir /workspace --env DATABASE_URL=file:./dev.db \
  node:24.22.0-bookworm@sha256:925de64a85319052d6971ae81ef2417da956e8a3a2c4a0fac732327970f017f5 \
  bash
```

In this network-disabled configuration, each checkout was tested separately:
the other candidate paths, working project path, and Docker socket were not
visible, and a file created in candidate A did not appear in the others. Do not
mount the host home, Docker socket, other candidates, or working application
data into candidate containers.

This verifies the local filesystem setup only. OpenCode, model authentication,
candidate invocation, and a network configuration that permits model access
without exposing other candidates have not yet been verified in these
containers. The post-preparation pilot is the planned gate for verifying
network-enabled invocation and continued isolation; until it passes, do not
treat the setup as ready for scored runs. Before an actual task, recreate or
refresh candidates from its approved base commit with equivalent fixtures; the
commit above is only the preparation snapshot.

The `coding` agent is configured as a subagent. In OpenCode V2, subagents run
in child sessions; the starter scaffold's `opencode run --dir ... --agent
coding` example should not be used as a primary-agent invocation. Check
`opencode run --help` and verify the actual isolated invocation and model
selection before conducting a comparison. Until then, report manual steps as
manual and do not claim candidates were run.

## Current limitations

The scaffold does not automatically create candidate worktrees, launch parallel
runs, collect token or cost telemetry, execute independent acceptance tests,
anonymize diffs, persist experiment results, generate reports, or select and
integrate a winner. These capabilities require a separate runner and must not
be reported as completed without evidence.

Sonar analysis requires an existing project configuration and available
credentials. If it cannot run, report that it was not run and explain why.

## References

- [OpenCode agents](https://opencode.ai/docs/agents/)
- [OpenCode configuration](https://opencode.ai/docs/config/)
- [OpenCode CLI](https://opencode.ai/docs/cli/)
- [OpenCode models](https://opencode.ai/docs/models/)
- [OpenCode skills](https://opencode.ai/docs/skills/)
