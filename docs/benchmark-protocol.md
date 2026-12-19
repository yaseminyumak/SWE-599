# Benchmark Project Protocol

## Project-wide rules

For every pilot and scored task, use the same approved task and frozen base for
all five Coding candidates, with separate isolated checkouts and equivalent
permissions, tools, fixtures and checks. Follow the
[benchmark requirements](benchmark-requirements.md) and
[scorecard](benchmark-scorecard.md).

Plan one Coding run per model per task, with at most one corrective prompt.
Each run has a 30-minute wall-clock limit, including permission waits and
initial checks. Time scoring compares recorded Coding durations within each
task, ending after the final response and decision not to request another
correction, or at the run limit. Later independent checks and UAT are excluded.
Do not silently repeat or replace failed, blocked or missing runs.

The project-wide ceiling is USD 0 in additional charges for Host, PM, Coding,
Quality and verification calls. Before any model call, verify an enforceable
control that blocks additional charges and obtain the required call approval.
Track account-wide usage and report per-run cost as `unknown` when it cannot
be attributed. Delayed reporting or an alert alone is not an enforceable cap.

Use the same fixed Quality evaluator for separate blinded reviews. After all
Quality reviews are frozen, score every AI-reported finding at its reported
severity; no human finding audit is required. Report the findings as AI
judgments, not verified defects. Record all five candidate outcomes
and their evaluations, including verified failures. Treat missing evidence or
infrastructure failures as `unknown` or `blocked`, not model failures.

For scored tasks, the owner approved `github-copilot/kimi-k3.1-pro` on
December 18, 2026, after the original evaluator became unavailable. The pilot
below retains its historical `github-copilot/kimi-k3` evaluator; the two
evaluator versions must not be treated as equivalent reviews.

## Pilot-specific procedure

This protocol describes preparation and the later pilot; it is not evidence
that a pilot has run or that the environment is ready. The pilot takes place
after the progress report and requires explicit approval for model calls. Its
purpose is to validate the workflow and practice scoring before the final
benchmark comparison, not to select a winner.

### Decisions and boundaries

- The topic is the comment character counter described in
  [Benchmark Requirements and Protocol](benchmark-requirements.md#21-pilot-task-comment-character-counter).
  During the pilot, PM drafts the detailed task, acceptance criteria,
  verification plan, and shared Issue; their content is not predefined here.
- Run the five Coding models listed in the [progress report](progress-report.md#31-opencode-workflow-and-candidates)
  once each, sequentially, from the same frozen base. Review every completed
  output separately with the fixed Quality evaluator
  `github-copilot/kimi-k3`. Calculate pilot-only weighted scores using the
  approved [scorecard](benchmark-scorecard.md), but do not include pilot
  scores or runs in final model comparisons, rankings, averages, or winner
  selection. No repetitions, final ranking, or integration are part of the
  pilot.
- Each Coding run has a 30-minute wall-clock limit, including permission
  waits, initial checks and at most one corrective prompt. Start the clock
  when the initial task prompt is submitted; stop after the final response
  and the decision not to request a correction, or when the limit expires.
  Record prompt times, pauses, interventions, and the final commit separately.
  Do not retry an expired run automatically.
- Compare each timed Coding duration to the fastest verified duration for the
  same task, regardless of acceptance result, using the scorecard formula.
  Include intervening waits and corrective rounds but exclude later independent
  checks and UAT. Record check times separately. For pilot
  `20261206-135851Z`, this method was approved after the runs and is a
  deviation from its frozen scorecard.
- The project-wide spending ceiling is **USD 0 in additional charges** across
  Host, PM, Coding, and Quality calls, including calls needed for verification.
  Included plan usage may be consumed, but provider-reported credits or premium
  requests must be recorded when available. Verify that additional paid usage
  is disabled or blocked before invoking models; an alert-only budget is not
  sufficient. This ceiling is not a claim about actual usage, model
  multipliers, or availability.
- Pilot output, publication, and integration are decided by the user after the
  pilot. Do not push, open PRs, merge, or delete evidence without separate
  approval. Pilot records must remain separate from scored benchmark records.

### A. Preconditions and task approval

1. Complete the progress report and confirm the user wants to begin the pilot.
   Record the applicable OpenCode, Node, Docker, dependency-lockfile and
   operating-system versions, and the five model IDs. A model listing is not
   evidence that it can be invoked.
2. Before any model call, obtain explicit user approval for the calls and
   confirm the account has an enforceable spending control that blocks all
   additional charges (USD 0). Included plan usage may be consumed but must
   be tracked where available. Record the control, baseline usage, plan,
   currency and measurement source without credentials. Account-wide reports
   may lag and do not provide per-run attribution; record unavailable per-run
   cost as `unknown`. If the additional-charge limit cannot be enforced, stop
   and ask the user. Do not change billing settings without explicit approval.
3. Host invokes PM to draft the task and one shared Issue, including applicable
   existing SRS IDs, explicit scope, observable acceptance criteria, and
   task-specific independent verification. PM asks the user through Host about
   material ambiguities; do not infer an answer. Preserve the existing
   comment-submission behavior. PM does not implement the task.
4. The user approves the final task, checks, and Issue title and body. Only
   then does PM, with shell permission approved, create the single Issue using
   `gh issue create` and return its number and URL to Host. On failure, record
   the error and stop; do not create duplicate Issues or silently let another
   agent create one. No candidate starts without the Issue.
5. Host records the approved task and Issue content and their hashes, exact
   base commit, lockfile hash, model IDs, neutral labels, run IDs, prompt and
   rubric hashes, scorecard version/hash, permissions, environment, commands,
   fixture recipe, timing comparison rule and 30-minute run limit, correction limit, and budget
   in a pilot manifest. Freeze these before
   the first Coding call. Configuration changes after freezing require user
   approval and a documented restart or exclusion of affected runs.

### B. Isolation and invocation readiness

1. Prepare five separate fresh checkouts at the frozen commit, each with its
   own Git metadata, dependencies, SQLite database, uploads and equivalent
   disposable fixtures. Do not use the working database or uploads. Record
   fixture provenance and compare hashes or equivalent deterministic contents.
   A Git worktree alone is not an isolation boundary.
2. Use a separate Docker container per candidate, with only that checkout
   mounted. Do not mount the host home, working repository, other candidates,
   Docker socket, shared OpenCode server/state, or Host-only identity mapping.
   Use separate OpenCode state and sessions per container. Freeze equivalent
   permissions, dependency versions, network policy and tool availability.
   Candidate branch names and labels must be neutral.
3. Before any model call in a candidate container, document and approve a concrete network and
   authentication design that permits the required provider access while
   preventing candidates from reading other workspaces, Host records, and
   credentials. Do not put credentials in prompts, source, logs, images, or
   review bundles. Mounting the host credential store into a candidate container
   does not meet this requirement. The repository currently has no verified
   credential broker or network-enabled container setup: if the design cannot
   be implemented and verified, stop; do not weaken isolation.
4. Check container mounts, processes, network access, and access attempts to
   other candidates and working data using non-sensitive sentinel files.
   Verify the restrictions again with the actual network-enabled invocation.
   Keep commands and outcomes as evidence; an inability to prove the boundary
   is a blocker, not a pass.
5. In each container, configure the `coding` subagent's model explicitly to
   the assigned provider/model ID in that container's OpenCode configuration,
   for example in its private `~/.config/opencode/opencode.json`:

   ```json
   {
     "agents": {
       "coding": { "model": "github-copilot/<assigned-model-id>" }
     }
   }
   ```

   Keep the Coding system instructions and all other settings identical, and
   inspect `opencode debug agents` and record the effective configuration and
   its hash, because higher-precedence configuration may override it. Do not commit the
   per-container override to the candidate branch. OpenCode documents that a
   subagent uses its configured model, or inherits the parent model if none is
   configured; selecting a model for Host alone is not proof of Coding's model.
   The `quality` subagent is configured separately. Launch through Host as
   child sessions, not `opencode run --agent coding` as a new primary session.
   A corrective prompt may resume the verified existing Coding child session
   directly; verify its parent, agent, model and preserved message history
   before treating it as the same run. See
   the OpenCode [agent model documentation](https://opencode.ai/docs/agents/#model).
6. During the pilot, record the parent and child session IDs and inspect actual
   child-session message metadata for provider and model ID. Use
   `opencode session export <session-id>` where supported and inspect the
   relevant child session separately if the parent export does not contain its
   messages. Treat configuration, an agent's self-report, and model listings as
   insufficient proof of actual model use. If metadata is absent, inconsistent,
   or exposes sensitive content that cannot be safely retained, stop and record
   `unknown`. Do not substitute a model. Exported transcripts may contain
   sensitive data: restrict access and sanitize before sharing.

### C. Execute each candidate

After all preconditions pass, Host runs the candidates one at a time:

1. Confirm the checkout is clean, at the frozen base, and isolated; assign
   `benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Start a fresh Host session
   in the container and delegate the same approved task and Coding instructions
   to `coding`. Record initial prompt and start time. Obtain approval before
   executing shell commands requested by the agent.
2. Record the actual child-session model evidence, responses, tool approvals,
   intervention and elapsed time. The clock continues while initial checks
   run and while Host decides whether to request a correction; stop it only
   after the final response and the decision that no correction will be
   requested. On a correctable task failure, Host may give one corrective
   prompt within the same 30-minute limit. Capture the prompt and both initial
   and final outcomes. An interrupted or unverifiable session must not be
   automatically retried. No manual code corrections count as a successful agent
   implementation.
3. When time expires, stop the specific active session/process using the
   available supported control, preserve partial output, and record a timeout.
   Verify it has stopped before another candidate runs. If cancellation cannot
   be verified, stop the entire pilot. Do not restart or automatically retry.
4. Coding commits its result locally on its assigned neutral branch. Host
   records the commit and verifies there are no uncommitted changes. A missing
   commit or dirty checkout is a failed run, not a reason to discard evidence.

The draft runner stores each new task's runtime under its record root:
`runtime/configs/<candidate-or-quality>/opencode.json`,
`runtime/agent-overrides/{candidate,quality}`, `runtime/quality-workspace`, and
`runtime/runs`. Its approved manifest must include the absolute
`candidate_root`, the full `base_commit`, `run_ids`, the SHA-256 of
`private/candidate-model-map.json` as `candidate_map_sha256`, the approved
`quality_evaluator` model ID, and the 30-minute and one-correction limits.
The historical pilot retains its original model. Build and independently review
a new snapshot against that task's draft manifest before freezing and
approving it; the pilot-only
review exception does not apply. Freeze `candidate_order` and an
`independent_checks` object with the approved `scope`, support archive path and
SHA-256, package-lock SHA-256, and per-check timeout. The scope contains
`allowed_paths` and optional `forbidden_paths` and `forbidden_deletions`.
When an approved task imposes no path allowlist, use `allow_all: true` with an
empty `allowed_paths` list instead of inventing restrictions; explicit
forbidden paths and deletion rules still apply if approved.
Each entry is an exact repository-relative path or a directory prefix ending in
`/`; both sides of renames are checked. Test modifications are flagged for
separate assessment, not automatically treated as weakened.

The common support archive contains the frozen `node_modules/` tree and
`font/routes.json` and `font/files/`; an optional `fixture/` supplies synthetic
untracked files. It must not overwrite tracked source. Hash and approve the
archive before the task starts; do not install dependencies during a run.
For now, do not select tasks that require dependency changes. The automated
check flags changes to dependency declarations or the lockfile even when their
paths are otherwise in scope; a changed lockfile also prevents use of the
frozen dependency environment.

Use `start`, optionally `correct`, then `finalize` when the decision to request
no further correction is made. For a new task, finalization stops the candidate,
then automatically runs the baseline checks and task-scope check against an
archive of its committed result, in separate offline containers. These checks
are outside the Coding timer. The next candidate is blocked until the previous
checks have records and every check container is confirmed stopped. Preserve
the private prompt, output and lifecycle records. A timeout stops the affected
container; if that stop cannot be verified, halt the experiment.

### D. Checks, review, and evidence

Run the same independent checks against each frozen candidate result,
immediately after its Coding run and before the next candidate starts. Initial
checks may also run during the timed candidate session to inform the one
permitted correction; the final independent checks are outside the Coding
timer and scorecard elapsed time. Capture command, start/end time, exit
code, and combined output separately for each check; do not rely on a
pipeline's final exit code.
The common baseline checks are:

```bash
npm run build
npm run lint
node --test tests/*.test.mjs
```

Use the frozen environment and `package-lock.json`; do not install or update
dependencies during an individual run. PM proposes task-specific acceptance
checks and, where needed, a documented manual browser check; the user approves
them before candidates start. Run independent checks outside candidate control,
against each frozen result. Record each acceptance criterion as pass, fail, or
unable to verify with evidence. Capture failed and unavailable checks as such.
Run Sonar only if an existing configured setup is available; otherwise record
`not_run` and the reason, not a pass.

Host creates one neutral review bundle per candidate from the frozen source,
approved task, and deterministic evidence. Remove model/provider identity,
branch and commit references, author metadata, workspace names, timestamps,
timing, usage/cost and candidate-specific logs; retain task-relevant code and
repository-relative paths. Keep the identity mapping in Host-only storage.
Inspect the bundle before review. If identifying content cannot be removed
without changing relevant evidence, mark the review compromised and stop.

Use a separate review environment containing only the current neutral bundle,
approved task, instructions and evidence, not any live candidate checkout,
Git metadata, or Host-only records. Use a fresh Quality child session for each
bundle with the same prompt and rubric, and verify its actual model from
child-session metadata. Freeze all five reviews. Record each review's findings
and reported severities, including an explicit empty list when appropriate.
No human finding audit is required; do not describe the findings as verified.

Host then applies the frozen scorecard to each pilot run, using the Quality
dimension scores, AI-reported findings and severities, mandatory check
outcomes, fastest verified Coding duration, elapsed time, and corrective-round count.
Record each component and the total or `unknown`, with evidence. A verified
mandatory failure at final evaluation scores 0; blocked or insufficiently
evidenced runs remain `unknown` unless the scorecard's failure gate applies.
Do not treat a timeout as a score of 0 without an agreed model-attributable
timeout rule and evidence. If the pilot stops early, retain any score supported
by the scorecard and mark missing inputs or unstarted runs appropriately.
Do not expose model identities, timings or other candidates' results to Quality
before its blinded reviews are frozen.

#### Pilot record layout

Host stores pilot records locally in the working repository under
`.benchmark/pilot/comment-counter/<pilot-id>/`, separate from candidate
checkouts and scored experiments. Use a unique UTC-based ID such as
`20261123-120000Z`; if it already exists, choose another unique ID without
overwriting anything. The following is the required layout, not a claim that
the files already exist:

```text
.benchmark/pilot/comment-counter/<pilot-id>/
  manifest.json
  task/
    task.json
    issue.md
    approvals.json
  setup/
    environment.json
    isolation.json
    budget.json
  private/
    candidate-model-map.json
  runs/
    <candidate-id>/<run-id>/
      result.json
      interactions.jsonl
      model-evidence.json
      quality-model-evidence.json
      score.json
      checks/
        results.json
        build.log
        lint.log
        tests.log
        acceptance.log
  reviews/
    <candidate-id>/<run-id>/
      bundle/
      quality.json
  report.md
```

Use neutral IDs such as `candidate-a` and `run-01`, not model names. The
pre-existing model-named directories under `comment-counter/` are not this
record layout and must not be used as review inputs. Create a run directory
only when preparing that run; a directory or placeholder is not evidence that
it ran. Record `not_run` in the final report for planned runs not started.

Host writes and maintains these records manually:

- `manifest.json`: pilot ID; approved task and Issue references and hashes;
  base commit and lockfile hash; five model IDs without their candidate
  assignments; neutral run IDs; environment, fixture, permission, check,
  prompt and rubric references; scorecard version/hash, timing rule, limits
  and budget. Freeze it before the first Coding call.
- `task/task.json` and `task/issue.md`: the approved PM task and exact approved
  Issue title and body, SRS IDs, acceptance criteria, verification plan,
  version/hash, Issue number and URL. Do not write unapproved drafts as if
  approved. `task/approvals.json` records the approval decision, time and
  evidence reference for the task, Issue content and billable calls.
- `setup/environment.json`, `isolation.json`, and `budget.json`: respectively,
  versions and fixture provenance; isolation design, verification commands,
  outcomes and evidence; and spending control, baseline and observed usage,
  currency and source. Record unknown values explicitly, never credentials.
- `private/candidate-model-map.json`: Host-only mapping from each neutral
  candidate and run to the assigned provider/model. Never include it in a
  review bundle or mount it into candidate or review containers.
- `runs/.../result.json`: candidate and run IDs, task and base references,
  branch and final commit if present, start/end timestamps, final status,
  initial and final acceptance outcomes, correction count, interventions,
  usage where available, limitations and references to its evidence. This
  directory is Host-only and may contain identity-revealing information. Use
  `passed`, `failed`, `blocked`, or `unknown` as the final run status.
- `interactions.jsonl`: chronological timestamped prompt, response, approval,
  intervention and correction records, one JSON object per event.
  `model-evidence.json` records actual parent/child session IDs, observed
  provider/model IDs and evidence references, or `unknown` with a reason.
  `quality-model-evidence.json` records the equivalent metadata for the
  corresponding Quality child session, outside the neutral bundle.
- `score.json`: the scorecard version/hash, fastest measured and actual Coding time,
  each component and its supporting evidence, final total or `unknown`, and
  any applicable failure gate. Save this separately after scoring so an
  already finalized `result.json` is not overwritten.
- `checks/results.json`: each check's exact command, start/end time, exit code
  or `unknown`, outcome and output-file reference, plus criterion-level
  pass/fail/unable-to-verify evidence. Save raw combined output to the named
  logs; use uniquely named additional logs for multiple acceptance checks or
  initial versus final checks. Record unavailable checks as `not_run` with
  a reason rather than inventing a log or exit code.
- `reviews/.../bundle/`: that run's neutral task, source/diff and sanitized
  deterministic evidence with repository-relative paths. `quality.json` holds
  the Quality output and reported findings; explicitly record an empty findings
  list when appropriate. Keep model-selection evidence outside the bundle.
- `report.md`: the pilot-level gate outcomes, evidence references, each
  planned run's status, score breakdown or `unknown`, failures, blockers,
  interventions and observed usage. Label all scores as pilot-only; do not
  produce a final benchmark winner or aggregate. Retain the report even if
  the pilot stops early.

Create the record root with owner-only access and keep it outside all candidate
and review container mounts. For review, copy only the current sanitized bundle
into a separate review environment; do not expose sibling bundles, run records,
or the model mapping. Verify anonymization before copying. The working
repository's `.gitignore` excludes this directory: records must not be
staged, committed, pushed, or published without explicit user approval and a
privacy review. Local storage alone is not a
backup; arrange an access-controlled backup only with user approval.

Never record secrets. Inspect transcripts and logs before retaining them; if
secrets cannot be safely removed without compromising necessary evidence, stop
and mark the affected evidence `unknown`. Restrict access to raw transcripts
and identity mappings. Append interaction events chronologically; after a
manifest, result, score, check output, review or report is finalized, do not overwrite
it. For a correction to a finalized record, add a new dated, uniquely named
file and cross-reference it; retain the original. If the record location is
unavailable, stop and report the problem rather than claiming evidence was
saved. Do not put pilot-generated records in candidate checkouts.

### E. Outcome and failure handling

The pilot passes only if all five assigned models and the fixed evaluator were
actually verified in their respective child sessions; isolation remained
verified with network access; all five candidate runs, applicable checks,
blind reviews and evaluations were completed and recorded; and
the required records are complete and traceable. A verified task or check
failure is a failed candidate result, not by itself a failed evaluation; apply
the scorecard's mandatory-failure rule. Record deviations explicitly.
Do not treat a model self-report, a configuration file, or an unrun check as
evidence of success.

If infrastructure, billing, authentication, model identity, isolation, or
evidence is unavailable, stop and record the pilot as `blocked` or `unknown`
with the reason; do not attribute an infrastructure failure to a model.
Record a verified task/check failure or timeout as a failed pilot run and
retain its evidence. Continue evaluation when the environment and evidence
remain safe and sufficient; otherwise stop for user review. Do not retry,
replace a model, alter the task or extend limits without user approval and a
documented plan. The final report lists each gate and its evidence and states
`passed`, `failed`, or `blocked/unknown`. Keep pilot-only scores out of final
benchmark results. Afterward, ask the user what to do with the Issue and outputs.
