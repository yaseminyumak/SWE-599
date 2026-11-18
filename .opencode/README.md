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
candidate. Model availability, permissions, and billing depend on the provider.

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

### Local data and candidate runs

Git worktrees do not automatically isolate external resources or ignored files.
For this project, each candidate needs its own SQLite database and
`data/uploads/` directory, with equivalent test fixtures. Do not point candidate
worktrees at the working database or upload directory. Set up dependencies,
environment variables, and fixtures equivalently without copying credentials
or committing local environment files.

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
