# AI Coding Benchmark — OpenCode Instructions

## Purpose
This repository contains an OpenCode-centered, task-by-task benchmark workflow.
For each task with an existing GitHub Issue, multiple coding models independently implement the same
task from the same base commit. Their outputs are evaluated, reported, and one
candidate is selected by the user before it is integrated.
For setup, workflow details, and current limitations, consult
[README.md](README.md) in this directory when needed.

## Non-negotiable fairness rules
- Do not compare candidates unless they received the same task text,
  acceptance criteria, repository state, and equivalent tool permissions.
- Record the exact base commit for every candidate and every task.
- Each candidate must use a separate Git worktree or clean checkout from the
  same frozen base. Give each its own SQLite database and `data/uploads/`
  folder initialized from the same seed and fixtures. Never access or
  modify the working database or uploads, and do not share mutable candidate
  state.
- Docker containers and credential brokers are optional. No container,
  mount/sentinel proof, or fixture-hash comparison is a readiness gate. Before
  a run, perform a lightweight check of workspace path, working directory,
  database/uploads locations, and non-sensitive fixture presence.
- Never let coding candidates read another candidate's branch, diff, logs,
  review, or result.
- Never place different-task or historical benchmark evidence in a Coding
  workspace. Exclude `.benchmark/pilot/`, prior `.benchmark/experiments/`, and
  all other task-specific benchmark prompts, diffs, logs, reviews, scores,
  diagnostics, and fixtures. If a frozen Git base contains these records, use
  clean copies that exclude them instead of an inherited worktree; verify the
  exclusion before launch. Cross-task exposure is infrastructure contamination,
  not a model failure, and affected runs shall be `blocked` or `unknown`.
- For pilot and scored runs, network/OS-boundary verification during an actual
  provider call is not a launch gate. Record unverified boundaries and residual
  risks; never report them as passed or claim full control on that dimension.
  Host may use existing authentication for local Host-invoked child sessions
  when no broker is used. Do not copy or expose credentials, mount the host
  credential store into optional containers, or share candidate data.
- Do not use user-provided snapshots, including screenshots or data snapshots,
  at any benchmark stage. If snapshot provenance is unknown, do not use it;
  obtain independent evidence instead. Snapshots generated independently by
  the workflow remain permitted when they do not contain or derive from a
  user-provided snapshot.
- Do not silently change prompts, model settings, token budgets, time limits,
  environment variables, dependencies, or test commands between candidates.
- For every task, plan one Coding run per model, with at most one corrective
  prompt and a 30-minute wall-clock limit per run.
- Before pilot and scored runs, verify account access and actual child-session
  model selection for each Coding model and the fixed Quality evaluator in
  separate Host-invoked child sessions. Explicitly configure each Coding
  model and the fixed Quality model in its separate profile, then verify both
  with `opencode debug agents`. Record parent/child session IDs, observed
  models, and preflight evidence; if verification fails, mark the preflight
  blocked or unknown and do not start the affected runs.
- Keep credentials out of prompts, source, logs, and exports. Inspect and
  redact transcripts and logs before retaining or sharing them.
- Complete and record evaluation of all five candidates. Include verified
  failures as failures; record infrastructure-blocked or insufficiently
  evidenced outcomes as `blocked` or `unknown`.
- Record unknown measurements as `unknown`; never estimate or invent them.
- Keep automated test outcomes separate from subjective review scores.
- Compare only the Coding model. Keep Host and PM procedures fixed, and use one
  fixed Quality evaluator model, prompt, and rubric for every anonymized review.
  Quality is an evaluator, not another candidate being compared. The selected
  evaluator is `github-copilot/kimi-k3.1-pro` (Kimi K3.1 Pro by Moonshot AI), outside the
  candidate set and its Anthropic, OpenAI, and Google model families. This
  avoids direct self-review and may reduce within-family bias but does not
  eliminate reviewer judgment bias.
- Keep candidate identities and identifying run metadata out of Quality
  review inputs. If a neutral review bundle cannot be prepared
  without altering task-relevant evidence, stop and mark the review compromised.
- Do not merge or cherry-pick until the user has made the integration decision.

## Task lifecycle
1. Host gathers the project context and the user's requested outcome.
2. PM drafts one bounded, testable task with applicable SRS IDs, acceptance
   criteria, task-specific checks, and the proposed GitHub Issue title/body.
   PM must not invent requirement IDs.
3. Host presents the task specification, scope, acceptance criteria, checks,
   and proposed Issue content to the user and waits for explicit approval.
   Only after approval, Host delegates creation of one GitHub Issue to PM,
   which uses `gh issue create` and returns its number and URL. The approved
   Issue is the readiness and scope gate; no separate manifest is required.
   All candidates share that Issue. Stop if PM cannot create it.
4. Confirm the base commit, Coding candidate models, fixed Quality evaluator
   (`github-copilot/kimi-k3.1-pro`), limits, and check commands.
5. Each Coding run uses a separate isolated checkout at that same base commit.
   Host supplies its neutral candidate ID, unique run ID, and branch name in
   the form `benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Coding verifies the
   base, creates only its assigned branch, implements, checks, and commits
   there. Coding does not push, merge, or access other candidate work.
6. All candidates receive identical task text and equivalent limits.
7. A deterministic evaluation stage runs the same checks on every candidate.
8. Host prepares a separate neutral review bundle for every completed change,
   removing candidate/model/provider identity, branch/commit/PR references,
   author metadata, timing, token/cost data, candidate-specific logs, and
   workspace names. Preserve repository-relative paths and task-relevant code,
   tests, and deterministic evidence. Keep the identity mapping Host-only. If
   identifying information cannot be removed without altering relevant code or
   evidence, stop and mark the review compromised rather than claim a blind
   evaluation.
9. The same fixed Quality evaluator reviews each bundle separately in a fresh
   session using the same task and rubric. It must stop without scoring if
   identifying metadata is present. Complete all blind reviews before proceeding.
10. Record every completed Quality finding and its reported severity. Apply the
   scorecard to all findings without a required human audit; distinguish AI
   judgments from verified defects and disclose possible overlap with Quality
   dimension scores.
11. Publishing neutral run branches and opening one PR per run is optional.
   If publishing, link the PRs to the shared GitHub Issue and do not disclose
   model identity in PR metadata or review input.
12. Host presents the results, PR links, and model identities to
   the user. Record the selected model/candidate and run, weighted-score
   winner, whether they match, and the user's rationale. The human selection
   is not a weighted-score component. Integrate only after the user's integration
   decision.
13. Run regression checks, close the shared Issue through the selected PR or
    Host, and start the next task from the resulting integration commit.

If requirements change after the Issue is created, Host updates the Issue.
All candidates affected by that change must receive the
same revised specification; disclose any run that cannot be repeated fairly.

The pilot follows the [project protocol](../docs/benchmark-protocol.md). Calculate its
pilot-only scores, but exclude them from final comparisons and winner
selection; the scored-benchmark selection and integration steps do not apply.
