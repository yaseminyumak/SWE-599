# Benchmark Project Protocol

## Project-wide rules

For every pilot and scored task, use the same approved task and frozen base for
all five Coding candidates, with separate isolated checkouts and equivalent
permissions, tools, fixtures and checks. Follow the
[benchmark requirements](benchmark-requirements.md) and
[scorecard](benchmark-scorecard.md).

Use the readiness rules in this document for current and future runs.
Historical pilot and experiment records may describe earlier Docker, broker,
mount, or hash-based checks; those details document what happened at the time
and are not current prerequisites.

Do not use user-provided snapshots, including screenshots or data snapshots,
in any benchmark stage or as evidence. If a snapshot's provenance is unknown,
do not use it; obtain independent evidence or record the affected result as
unknown. Independently generated snapshots remain permitted when they do not
contain or derive from user-provided snapshots.
Candidate workspaces must also exclude all benchmark evidence from different
tasks and historical pilots, including prompts, implementations, branches,
diffs, logs, reviews, scores, diagnostics, and fixtures. Prior-task exposure is
cross-task contamination and an infrastructure failure, not a candidate
model failure.

Candidates may run in parallel with isolation and equivalent resource
allocations. Record the allocations and any observed contention; disclose
conditions that compromise comparability.

Before pilot and scored runs, verify account access and actual child-session
provider/model selection for each assigned Coding model and the fixed Quality
evaluator in their respective candidate and Quality workflows. Use separate
preflight sessions, record the parent and child session IDs and observed model
metadata, and mark unavailable or inconsistent results as blocked or unknown.
Do not start a candidate or Quality review until its preflight confirms account
access and the intended child-session model. A risk exception must not bypass
this invocation-readiness gate or permit silent model substitution.

For pilot and scored runs, verification of network or OS-level isolation during
an actual provider call is not a launch prerequisite. Record whether each
boundary was verified, the evidence, and any residual exposure as a limitation;
do not describe unverified isolation as passed or claim the comparison was
fully controlled on that dimension. If no credential broker is implemented,
local Host-invoked sessions may use existing host OpenCode authentication.
Keep raw credentials outside candidate workspaces and out of prompts, source,
logs, and exported bundles. Do not mount the host credential store into
optional containers. This allowance does not permit sharing candidate data or
waive separate workspaces, equivalent conditions, or verification of actual
provider/model selection.

Plan one Coding run per model per task, with at most one corrective prompt.
Each run has a 30-minute wall-clock limit, including permission waits and
initial checks. Time scoring compares recorded Coding durations within each
task, ending after the final response and decision not to request another
correction, or at the run limit. Later independent checks and UAT are excluded.
Do not silently repeat or replace failed, blocked or missing runs.
The scorecard's bands for two or more corrective rounds are generic and do not
apply when the approved task Issue permits at most one. Change a run limit only
after an explicitly approved protocol and task Issue revision; do not extend a
run based on the scorecard table alone.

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
  During the pilot, PM drafts the detailed task, acceptance criteria, and
  shared Issue; their content is not predefined here.
- Run the five Coding models listed in the [progress report](progress-report.md#31-opencode-workflow-and-candidates)
  once each from the same frozen base. Review every completed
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
- For the historical pilot, compare each timed Coding duration to the fastest verified duration for the
  same task, regardless of acceptance result, using the scorecard formula.
  Include intervening waits and corrective rounds but exclude later independent
  checks and UAT. Record check times separately. For pilot
  `20261206-135851Z`, this method was approved after the runs and is a
  deviation from its frozen scorecard.
- Pilot output, publication, and integration are decided by the user after the
  pilot. Do not push, open PRs, merge, or delete evidence without separate
  approval. Pilot records must remain separate from scored benchmark records.

### A. Preconditions and task approval

1. Complete the progress report and confirm the user wants to begin the pilot.
   Record the applicable OpenCode, Node, Docker (if used), dependency-lockfile
   and operating-system versions, and the five model IDs. A model listing is
   not evidence that it can be invoked.
2. Before any model call, obtain explicit user approval for the calls.
3. Host invokes PM to draft the task and one shared Issue, including applicable
   existing SRS IDs, explicit scope, observable acceptance criteria, and
   task-specific checks. PM asks the user through Host about material
   ambiguities; do not infer an answer.
   Preserve the existing comment-submission behavior. PM does not implement
   the task.
4. The user approves the final task, checks, and Issue title and body. Only
   then does PM, with shell permission approved, create the single Issue using
   `gh issue create` and return its number and URL to Host. On failure, record
   the error and stop; do not create duplicate Issues or silently let another
   agent create one. No candidate starts without the Issue.
5. Host records the approved task and Issue content and their hashes, exact
   base commit, lockfile hash, model IDs, neutral labels, run IDs, prompt and
   rubric hashes, scorecard version/hash, permissions, environment, commands,
   fixture recipe, timing comparison rule, 30-minute run limit, and correction
   limit in the approved task Issue and run records before the first Coding
   call. Configuration changes after the first Coding call require user
   approval and a documented restart or exclusion of affected runs.

### B. Isolation and invocation readiness

1. Prepare five separate workspaces from the exact frozen base commit, using
   separate Git worktrees or clean copies. Give each workspace its own SQLite
   database copy and uploads folder, initialized from the same approved seed
   and fixtures. Never read from, copy over, or modify the working database or
   uploads. Do not use user-provided snapshots. Record the seed and fixture
   provenance and initialization commands. Hash comparisons are not required.
   Confirm each workspace is clean at the frozen commit and that its
   database, uploads, and other mutable application state are not shared with
   another active candidate.
   Candidate workspaces must not contain or expose benchmark records, prompts,
   diffs, reviews, scores, diagnostics, fixtures, or other task evidence from a
   different task or historical pilot. In particular, `.benchmark/pilot/`,
   prior `.benchmark/experiments/`, and any other task-specific benchmark
   history must be excluded from every candidate copy. If the frozen base
   commit contains such records, use clean copies and copy only the approved
   application source, rather than a Git worktree that inherits those files.
   Git worktrees are otherwise acceptable only when the frozen checkout has no
   cross-task benchmark records or an equivalent verified exclusion prevents
   candidate access. Record the exclusion method and verify that each candidate
   workspace has no prior-task or other-candidate benchmark records before
   launch. Seeing a different task's information is infrastructure
   contamination; it is not evidence of, and must not be scored as, a Coding
   candidate failure.
2. Use a separate OpenCode state/configuration and session for each candidate;
   do not share mutable session state across active runs. Keep permissions,
   dependency versions, tool availability, instructions, and fixture contents
   equivalent. Candidate branches and labels must be neutral. Worktrees are
   acceptable, but record that they share repository object/ref metadata; use
   clean copies if that shared metadata would affect a run.
3. Docker containers and credential brokers are optional and may be omitted
   as a documented scope/risk trade-off. If containers are used, keep
   candidate data and OpenCode state separate and do not expose the host
   credential store or another candidate's state. No container, bind-mount,
   sentinel, or Docker Desktop path proof is a general readiness gate.
4. Do not put credentials in prompts, source, logs, or exported bundles. When
   no broker is available, the Host may use its existing OpenCode
   authentication for local Host-invoked child sessions. Do not copy raw
   credentials into a workspace or expose them through Coding tools. Record
   that network and OS-level boundary verification is unverified when it has
   not been tested; this is a limitation to report, not a hard stop. Any
   observed credential disclosure or cross-candidate mutable-state sharing
   remains a stop-and-investigate event.
5. Before runs, perform and record a lightweight sanity check of each
   workspace's path and working directory, separate database and uploads
   locations, and non-sensitive fixture presence. If containers are used,
   note their working directory and relevant mounts; no sentinel or
   mount-integrity proof is required. Do not compare fixture hashes or inspect
   or print secrets or working data. Keep a brief command/result note in the
   setup record. Lack of a verified network or OS boundary is recorded as a
   limitation, not represented as a successful isolation test or a hard stop.
   Independently verify that `.benchmark/pilot/`, prior
   `.benchmark/experiments/`, and any other different-task benchmark evidence
   are absent. A candidate workspace that inherits such data must be rebuilt
   as a clean copy before launch.
6. In each candidate's private OpenCode configuration, set the `coding`
   subagent's model explicitly to its assigned provider/model ID, for example:

   ```json
   {
     "agents": {
       "coding": { "model": "github-copilot/<assigned-model-id>" }
     }
   }
   ```

   Keep Coding instructions and all other settings identical, inspect
   `opencode debug agents` once in each candidate's isolated configuration, and
   record the effective agent/model configuration. A configuration hash may
   be retained as optional audit metadata, not as a readiness comparison. Do
   not commit local overrides to candidate branches. Selecting a model for Host alone
   does not verify the Coding model. Configure Quality separately with the
   fixed evaluator model and inspect its effective configuration with
   `opencode debug agents` as well. Launch through Host as child sessions, not
   `opencode run --agent coding` as a new primary session. A corrective prompt
   may resume the verified existing Coding child session directly; confirm its
   parent, agent, and preserved message history before treating it as the same
   run. See the OpenCode [agent model documentation](https://opencode.ai/docs/agents/#model).
7. In separate preflight sessions, confirm account access and actual
   child-session provider/model selection for every assigned Coding model and
   the fixed Quality evaluator. Record parent and child session IDs, observed
   model metadata, and a brief result. Restrict raw transcripts and redact
   them before export or sharing. If access or actual selection cannot be
   verified for a model, mark that preflight blocked or unknown and do not
   start its run or review.

### C. Execute each candidate

After all preconditions pass, Host runs the candidates:

1. Confirm the workspace is clean, at the frozen base, and has separate
   mutable data and OpenCode state. Use the neutral branch pattern
   `benchmark/<TASK-ID>/<candidate-id>/<run-id>` (the existing pattern).
   Start a fresh Host session for that workspace (a container is optional)
   and delegate the same approved task and Coding instructions to `coding`.
   Record the initial prompt and actual child-call start time. Obtain approval before executing
   shell commands requested by the agent.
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
   Verify it has stopped. If cancellation cannot be verified, stop the entire
   pilot. Do not restart or automatically retry.
4. Coding commits its result locally on its assigned neutral branch. Host
   records the commit and verifies there are no uncommitted changes. A missing
   commit or dirty checkout is a failed run, not a reason to discard evidence.

If the draft runner is used, it stores each new task's runtime under its record root:
`runtime/configs/<candidate-or-quality>/opencode.json`,
`runtime/agent-overrides/{candidate,quality}`, `runtime/quality-workspace`, and
`runtime/runs`. Supply the runner's required operational inputs, including
`candidate_root`, `base_commit`, `run_ids`, `candidate_map_sha256`, the
`quality_evaluator` model ID, and the run limits, through its runtime
configuration. Record the effective configuration and relevant hashes with
the run evidence; it does not require separate manifest approval. For other
host workflows, record the equivalent per-candidate configuration and state
paths and their hashes. The historical pilot retains its original model.
Build and independently review a new snapshot against the approved task Issue
and runtime configuration before launch; the pilot-only review exception does
not apply. An owner may approve a named scored-task risk exception only after
the task Issue and run evidence are updated, unresolved independent-review
findings are recorded, and the launch approval explicitly names the exception.
Such an exception cannot bypass account-access or child-session model
preflights. It applies only to that task and run record; it must not be reused
silently for later tasks or candidates. Freeze `candidate_order` and an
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
are outside the Coding timer. Record each check and confirm its container has
stopped. Preserve the private prompt, output and lifecycle records. A timeout
stops the affected container; if that stop cannot be verified, halt the
experiment.

### D. Checks, review, and evidence

Run the same independent checks against each frozen candidate result. Initial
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
Use the common [Sonar configuration](../sonar-project.properties) for every
candidate after its result commit is frozen. Prepare the scanner and authorized
Sonar service once, then run the same scan for each candidate from a separate
analysis directory containing that candidate's exact committed source:

```bash
sonar-scanner -Dsonar.projectKey=swe599-TASK-000X-candidate-X-run-X
```

Replace the example key with a unique, neutral key for each task, candidate,
and run. Keep the scanner version, service, quality profile, gate, and analysis
settings consistent. Record the shared properties file's SHA-256 as
`sonar_config_sha256` with each scan result; if it is missing or differs,
record `failed_to_start` rather than scan with changed settings. Use an isolated
scanner cache for each analysis directory. The configured local service and scanner startup instructions are
in the [OpenCode guide](../.opencode/README.md#local-macos-setup). Record the
commit-to-key mapping privately, along with
scan status, command, exit code, and available analysis and Quality Gate
results. A successful scanner submission is not by itself a completed server
analysis or a passed gate; record those statuses separately.

The shared properties file belongs at the repository root. For a frozen
commit that predates it, copy the same file into the root of an isolated
analysis-only copy of that commit, without modifying the candidate commit or
overwriting an existing configuration. Place archive-based analysis copies
outside any other Git checkout so an unrelated parent's ignore rules and
revision cannot be attributed to the candidate. Confirm the scanner indexed
the candidate's source and tests; zero indexed files is an invalid analysis,
not a pass. Record invalid attempts separately and use a fresh analysis key
when retrying. Do not scan later uncommitted changes as though they were part
of the frozen result. Separate project keys do not establish a common new-code
baseline; without an explicit comparable baseline, record whether findings
are new as `unknown`.

Use an authorized local or self-hosted Sonar service and protect source and
credentials. Supply `SONAR_HOST_URL` and `SONAR_TOKEN` through the execution
environment, not in the properties file, command arguments, logs, or review
bundles. Inspect and redact scanner output before retaining or sharing it.
If the scanner, service, access, or analysis is unavailable or fails, record
the applicable `sonar_status`: `failed_to_start`, `unreachable`, `timed_out`,
or `not_run`, with the reason and raw error evidence. Do not invent a score
or treat missing evidence as a pass or an automatic model failure. Any scan performed after a run's result commit
is frozen is separate, retrospective evidence under this rule.

Use `ran_clean` only for a completed analysis with zero open issues and
`ran_with_findings` when open issues exist. Use `not_run` if the stage was not
attempted, `unreachable` for an unavailable service or unusable API result,
and `timed_out` for a scanner or server timeout. Use `failed_to_start` for
local preparation, configuration, or scanner failure and for a server task
reported as failed or canceled; record the exact failure stage and raw error
so a server-side failure is not misrepresented as a launch failure.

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
bundle with the same prompt and rubric. Freeze all five reviews. Record each
review's findings and reported severities, including an explicit empty list when appropriate.
No human finding audit is required; do not describe the findings as verified.

Host then applies the frozen scorecard to each pilot run, using the Quality
dimension scores, AI-reported findings and severities, acceptance criteria
outcomes, fastest verified Coding duration, elapsed time, and corrective-round count.
Record each component and the total or `unknown`, with evidence. Under the
current scorecard, a verified acceptance criterion failure gives a total of 0
only when the run's duration is verified. Preserve historical pilot scores
under their applicable frozen scorecard rather than rewriting them.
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
overwriting anything. The following is a suggested layout, not a claim that
the files already exist. The shared Issue is the approval and scope record;
no separate manifest or approval file is required.

```text
.benchmark/pilot/comment-counter/<pilot-id>/
  task/
    task.json
    issue.md
  setup/
    environment.json
    isolation.json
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

Use neutral IDs such as `candidate-01` and `run-01`, not model names. The
pre-existing model-named directories under `comment-counter/` are not this
record layout and must not be used as review inputs. Create a run directory
only when preparing that run; a directory or placeholder is not evidence that
it ran. Record `not_run` in the final report for planned runs not started.

Host saves and maintains these records:

- `task/task.json` and `task/issue.md`: a copy of the approved PM task and
  exact shared Issue title and body, SRS IDs, acceptance criteria, version/hash,
  Issue number and URL. The Issue records approval; do not treat an unapproved
  draft as approved or require a separate approval file.
- `setup/environment.json` and `isolation.json`: respectively, versions and
  fixture provenance; and workspace, database, uploads, OpenCode state/session
  separation, sanity-check commands and outcomes, optional container details
  if used, and network/OS-boundary evidence or limitations.
- `private/candidate-model-map.json`: Host-only mapping from each neutral
  candidate and run to the assigned provider/model. Never include it in a
  review bundle or candidate workspace.
- `runs/.../result.json`: candidate and run IDs, task and base references,
  branch and final commit if present, start/end timestamps, final status,
  initial and final acceptance outcomes, correction count, interventions,
  usage where available, limitations and references to its evidence. This
  directory is Host-only and may contain identity-revealing information. Use
  `passed`, `failed`, `blocked`, or `unknown` as the final run status.
  For future scored runs, `result.json` must also contain
  `candidate_id`, `model_id`, `parent_session_id`, `child_session_id`,
  `started_at`, `ended_at`, `start_ts`, `end_ts`, `duration_s`,
  `duration_source`, `timing_boundary_uncertainty_s`, `timing_evidence_scope`,
  `iterations`, `commit_hash`, `lint`, `build`, `test`,
  `sonar`, `quality_score`, `findings`, and `total_score`.   Capture wall-clock
  child-call start and final decision timestamps through the Harness,
  plus the observed child returns and correction start, and store them directly;
  do not derive these fields from a model or subagent text
  summary. Use `harness_timer` only for a verified Harness wall-clock reading.
  `start_ts` is the initial child-call boundary and `end_ts` is the final
  decision or limit. The timer continuously includes intervening waits and
  corrective rounds. If any required timestamp or timer cannot be verified,
  set `duration_s` and `total_score` to `null`, even if an acceptance failure
  is verified, and state the reason in `duration_source`; never estimate or
  fabricate the value.
  The draft runner uses a synchronous pre-delegation file handshake to sample
  the runner's sleep-inclusive clock, then measures through the final decision.
  The runner records the delay through observing dispatch return as an upper
  bound on pre-call overhead; a missing acknowledgment or dispatch observation,
  delay above one second,
  unreliable clock, inconsistent session evidence, or an expired run without
  an exact limit boundary yields `unknown`. Observed child-return times are
  recorded after session verification and are not exact return instants.
  The Host timer includes delegation overhead and is never substituted for
  Coding time. The handshake signal is candidate-accessible, so it is not
  tamper-proof; disclose this as `candidate_accessible_handshake`, not as a
  verified isolation boundary. The owner accepts this residual risk rather
  than stopping the run. In an isolated OpenCode v2.3.2 test the `subagent`
  after-hook returned while the child was still running; it is not a
  child-completion event.
  The run record must also contain `sonar_status` with exactly
  `ran_clean`, `ran_with_findings`, `failed_to_start`, `unreachable`,
  `timed_out`, or `not_run`. Trigger per-candidate scanning after the frozen
  commit is ready and retain scanner/API raw logs. Only
  `ran_clean` or `ran_with_findings` permits Sonar finding and deduction fields
  to be completed; all other statuses require `evidence_unavailable`, not zero.
  If Sonar is unavailable, keep any non-Sonar Quality observations separately
  but leave the combined `quality_score` and findings score unknown.
- `interactions.jsonl`: chronological timestamped prompt, response, approval,
  intervention and correction records, one JSON object per event.
  `model-evidence.json` records actual parent/child session IDs, observed
  provider/model IDs and evidence references, or `unknown` with a reason.
  `quality-model-evidence.json` records the equivalent metadata for the
  corresponding Quality child session, outside the neutral bundle.
- `score.json`: the scorecard version/hash, fastest measured and actual Coding time,
  lowest and per-run verified Coding cost estimates in USD,
  each component and its supporting evidence, final total or `unknown`, and
  any applicable failure gate. Distinguish provisional and final totals. Save
  this separately after scoring so an already finalized `result.json` is not
  overwritten. A `null` quality or score field in the Coding-stage record is
  pending until evaluation, not evidence that the evaluation found nothing.
  After the checks and review, create a separate immutable evaluated run
  record with the required run fields, `quality_score`, `findings`,
  `total_score`, and a reference to `score.json`; use `null` for unavailable
  values and state the reason. Keep the original Coding-stage record. For any
  later recalculation, create a new uniquely named score and evaluated record.
- `checks/results.json`: each check's exact command, start/end time, exit code
  or `unknown`, outcome and output-file reference, plus one final
  pass/fail/unable-to-verify result and evidence per approved criterion.
  Missing, duplicate, or contradictory criterion records are unable to
  verify; Quality's `partial` is not by itself a final gate result. Save raw combined output to the named
  logs; use uniquely named additional logs for multiple acceptance checks or
  initial versus final checks. Record unavailable checks as `not_run` with
  a reason rather than inventing a log or exit code.
- `reviews/.../bundle/`: that run's neutral task, source/diff and sanitized
  deterministic evidence with repository-relative paths. `quality.json` holds
  the JSON object from the Quality output and reported findings; retain any
  separate human-readable summary separately. Explicitly record an empty
  findings list when appropriate. Keep model-selection evidence outside the bundle.
- Host assembles the criterion evidence and frozen Quality output after Coding,
  then applies the scorecard using successful runs alone to set each task’s verified time
  and estimated cost references, including corrective rounds. Failed runs remain in averages.
  Until these stages complete, scoring inputs are pending or unknown; a
  Coding completion alone is not a completed evaluation. The current draft
  runner does not populate the final Quality findings or calculate the total
  automatically; this step must be completed and verified separately.
- `report.md`: the pilot-level gate outcomes, evidence references, each
  planned run's status, score breakdown or `unknown`, failures, blockers,
  interventions and observed usage. Label all scores as pilot-only; do not
  produce a final benchmark winner or aggregate. Retain the report even if
  the pilot stops early.

Create the record root with owner-only access and keep it outside candidate
and review workspaces. If optional containers are used, do not mount the
record root into them. For review, copy only the current sanitized bundle into
a separate review environment; do not expose sibling bundles, run records, or
the model mapping. Verify anonymization before copying. The working
repository's `.gitignore` excludes this directory: records must not be
staged, committed, pushed, or published without explicit user approval and a
privacy review. Local storage alone is not a
backup; arrange an access-controlled backup only with user approval.

Never record secrets. Inspect transcripts and logs before retaining them; if
secrets cannot be safely removed without compromising necessary evidence, stop
and mark the affected evidence `unknown`. Restrict access to raw transcripts
and identity mappings. Append interaction events chronologically; after a
task Issue snapshot, result, score, check output, review or report is finalized,
do not overwrite it. For a correction to a finalized record, add a new dated, uniquely named
file and cross-reference it; retain the original. If the record location is
unavailable, stop and report the problem rather than claiming evidence was
saved. Do not put pilot-generated records in candidate checkouts.

### E. Outcome and failure handling

The pilot passes only if the required Coding and Quality model preflight
verification succeeded; five distinct workspaces, databases, uploads folders,
and OpenCode sessions were maintained; all five candidate runs, applicable
checks, blind reviews and evaluations were completed and recorded; and the
required records are complete and traceable. Record unverified network or
OS-level boundaries as limitations; they are not hard-stop gates under this
protocol. A verified acceptance criterion failure is a failed candidate result,
not by itself a failed evaluation; apply the scorecard's total-score precedence.
Record deviations explicitly. Do not treat an unrun check as evidence of
success.

If account access, actual model selection, workspace/data separation,
credential handling, billing, or required evidence is unavailable, stop the
affected run or review and record it as `blocked` or `unknown` with the reason;
do not attribute an infrastructure failure to a model. Unverified network or
OS-level boundary controls alone are documented limitations, not stop
conditions, provided credentials remain protected and candidate mutable state
is not shared.
Record a verified task/check failure or timeout as a failed pilot run and
retain its evidence. Continue evaluation when the environment and evidence
remain safe and sufficient; otherwise stop for user review. Do not retry,
alter the task or extend limits without user approval and a documented plan.
The final report lists each gate and its evidence and states
`passed`, `failed`, or `blocked/unknown`. Keep pilot-only scores out of final
benchmark results. Afterward, ask the user what to do with the Issue and outputs.
