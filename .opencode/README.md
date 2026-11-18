# OpenCode AI Coding Benchmark

This repository contains the instruction and configuration layer for a
task-by-task coding benchmark. It is not an automated benchmark runner.

## Components

- `host`: coordinates the workflow and user approvals.
- `pm`: prepares a bounded task and acceptance criteria.
- `coding`: implements an approved task in an isolated candidate worktree.
- `quality`: reviews an anonymized candidate against the same rubric.
- `sonar-review`: reviews results from an existing Sonar setup when available.
- [benchmark-instructions.md](benchmark-instructions.md): benchmark fairness
  rules and task lifecycle, loaded through [opencode.jsonc](../opencode.jsonc).
- [AGENTS.md](../AGENTS.md): shared repository instructions.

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
[time plan](../docs/timeplan.md#31-opencode-workflow-and-candidates).
Model availability, permissions, and billing depend on the provider and account;
listing a model does not verify that it can be run.

Before the November 22 progress report, prepare and verify the environment and
agree on the tasks and acceptance criteria. Candidate implementation, the pilot,
and model comparison start after the report is submitted.

## Semi-manual preparation

Use the existing agent instructions with manual setup, checks, and record
collection; do not assume an automated runner exists. Before the progress
report:

- [ ] Agree on bounded benchmark tasks, SRS requirement IDs and acceptance
      criteria, repetitions, limits, and measurement procedures.
- [ ] Check the selected models' account access and usage limits. With user
      approval for any billable calls, verify each model and the model actually
      used by the Coding child session. Record evidence or mark it unverified.
- [ ] Prepare equivalent isolated candidate workspaces, databases, uploads,
      fixtures, permissions, and dependencies from the same recorded base.
      Worktrees alone do not prevent access to other candidates' files; verify
      access restrictions separately. If isolation cannot be verified, do not
      treat the result as a controlled comparison.
- [ ] Verify the same build, lint, and applicable test or smoke-test commands,
      and decide how their outputs and exit codes will be saved.
- [ ] Exercise the workflow with a small disposable, non-benchmark check:
      invocation, record collection, checks, and anonymized review. Do not
      implement an actual benchmark task before the progress report. Record
      failures and limitations rather than claiming readiness.

After the report, run the pilot and approved benchmark tasks under the same
conditions for all candidates. Document which steps were manual.

## Benchmark workflow

1. Ask Host to inspect the project and have PM draft a bounded task.
2. Review and approve the task and its acceptance criteria before any
   candidate starts coding.
3. Record the approved task, exact base commit, model IDs, OpenCode version,
   permissions, commands, environment, and run limits.
4. Prepare an isolated worktree or checkout for each candidate from that same
   base commit. Uncommitted files are not included in a new Git worktree;
   ensure the approved baseline contains the necessary configuration and
   task, without committing or integrating anything without user approval.
5. Give every candidate the identical approved task and coding instructions.
   Keep other candidates' changes, logs, and results out of its context.
6. Run the same available acceptance checks, build, lint, and tests for each
   candidate. Record missing checks or measurements rather than estimating them.
7. Give Quality each candidate's anonymized changes and the same task and
   review rubric. Compare its review with the separately recorded test results.
8. Present the results for user selection. Integrate only after explicit
   approval, then run the required regression checks.

The [weighted score framework](../docs/timeplan.md#33-weighted-score) defines
the agreed weights and mandatory acceptance gate. The
[approved scorecard](../docs/benchmark-scorecard.md) specifies conversion and
aggregation rules and includes a manual recording template. Freeze its version
and agree on task-specific targets, checks, limits, timeout policy and repetition
count before any benchmark runs. Quality performs the blind review; Host reports
the score breakdown and raw evidence separately.

### Experiment records

Keep the approved task, its SRS requirement IDs and acceptance criteria, and
one immutable record per task and candidate under `.benchmark/` or a
user-approved storage location, following the layout in
[host.md](agents/host.md). Include chronological prompts, response summaries,
corrective iterations, results, and supporting evidence. Do not record secrets.
These records must currently be created manually; the scaffold does not
automatically persist them or collect telemetry. Mark unavailable measurements
as `unknown`.

The following is a manual starting template for each candidate result. Replace
placeholders with observed values; preserve separate raw check outputs under
`test-results/` and the anonymized review under `quality/` as described in
[host.md](agents/host.md). Record the approved task and shared run configuration
in the corresponding task and experiment files.

```json
{
  "task_id": "<task-id>",
  "experiment_id": "<experiment-id>",
  "candidate_id": "<neutral-candidate-id>",
  "requirement_ids": ["<SRS-id>"],
  "task_version_or_hash": "<version-or-hash>",
  "base_commit": "<commit-sha>",
  "model_id": "<provider/model-id>",
  "model_selection_evidence": "unknown",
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
  "acceptance_decision": "unknown",
  "weighted_score": "unknown",
  "score_breakdown_and_method": "<record-or-unknown>",
  "limitations": "<record-or-none>"
}
```

Keep model identities, usage and cost data, other candidates' results, and
identifying metadata out of the Quality review input until its review is
complete. Do not copy credentials or other secrets into records or review
materials.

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
containers. Do not treat this as a ready-to-run benchmark until those checks
are completed. Before an actual task, recreate or refresh candidates from its
approved base commit with equivalent fixtures; the commit above is only the
preparation snapshot.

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
