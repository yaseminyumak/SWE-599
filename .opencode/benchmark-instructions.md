# AI Coding Benchmark — OpenCode Instructions

## Purpose
This repository contains an OpenCode-centered, task-by-task benchmark workflow.
For each approved task, multiple coding models independently implement the same
task from the same base commit. Their outputs are evaluated, reported, and one
candidate is selected by the user before it is integrated.
For setup, manual workflow details, and current limitations, consult
[README.md](README.md) in this directory when needed.

## Non-negotiable fairness rules
- Do not compare candidates unless they received the same approved task text,
  acceptance criteria, repository state, and equivalent tool permissions.
- Record the exact base commit for every candidate and every task.
- Each candidate must use an isolated Git worktree or isolated checkout.
- Never let coding candidates read another candidate's branch, diff, logs,
  review, or result.
- Do not silently change prompts, model settings, token budgets, time limits,
  environment variables, dependencies, or test commands between candidates.
- For every task, plan one Coding run per model, with at most one corrective
  prompt and a 30-minute wall-clock limit per run. Apply the project-wide
  USD 0 additional-charge ceiling to all model and verification calls; do not
  call models without a verified enforceable spending control. Report
  unavailable per-run cost as `unknown`.
- Complete and record evaluation of all five candidates. Include verified
  failures as failures; record infrastructure-blocked or insufficiently
  evidenced outcomes as `blocked` or `unknown`.
- Record unknown measurements as `unknown`; never estimate or invent them.
- Keep automated test outcomes separate from subjective review scores.
- Compare only the Coding model. Keep Host and PM procedures fixed, and use one
  fixed Quality evaluator model, prompt, and rubric for every anonymized review.
  Quality is an evaluator, not another candidate being compared. The selected
  evaluator is `github-copilot/kimi-k3` (Kimi K3 by Moonshot AI), outside the
  candidate set and its Anthropic, OpenAI, and Google model families. This
  avoids direct self-review and may reduce within-family bias but does not
  eliminate reviewer judgment bias. Verify account access in the post-preparation
  pilot, before scored runs; obtain user approval before any replacement and
  disclose evaluator changes.
- Keep candidate identities and identifying run metadata out of Quality
  review inputs. If a neutral review bundle cannot be prepared
  without altering task-relevant evidence, stop and mark the review compromised.
- Do not merge, cherry-pick, reset, push, or alter the user's main branch without
  explicit user approval.

## Task lifecycle
1. Host gathers the project context and the user's requested outcome.
2. PM drafts one bounded, testable task with applicable SRS IDs, acceptance
   criteria, and the proposed GitHub Issue title/body. PM must not invent
   requirement IDs.
3. The user approves the task specification, acceptance criteria, and Issue
   content. Host then delegates creation of one GitHub Issue to PM, which uses
   `gh issue create` with approved shell permission and returns its number and
   URL for the task and experiment records. All candidates share that Issue;
   stop if PM cannot create it.
4. Host freezes the approved task/Issue version, base commit, scorecard version,
   Coding candidate models, fixed Quality evaluator
   (`github-copilot/kimi-k3`), prompt/rubric versions, limits, and check
   commands. The post-preparation pilot must verify actual account access and
   child-session model selection before any scored candidate run. Do not
   silently substitute a different model if it is unavailable.
5. Each Coding run uses a separate isolated checkout at that same base commit.
   Host supplies its neutral candidate ID, unique run ID, and branch name in
   the form `benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Coding verifies the
   base, creates only its assigned branch, implements, checks, and commits
   there. Coding does not push, merge, or access other candidate work.
6. All candidates receive identical task text and equivalent limits.
7. A deterministic evaluation stage runs the same checks on every candidate.
8. Host prepares a separate neutral review bundle for every frozen change,
   removing candidate/model/provider identity, branch/commit/PR references,
   author metadata, timing, token/cost data, candidate-specific logs, and
   workspace names. Preserve repository-relative paths and task-relevant code,
   tests, and deterministic evidence. Keep the identity mapping Host-only. If
   identifying information cannot be removed without altering relevant code or
   evidence, stop and mark the review compromised rather than claim a blind
   evaluation.
9. The same fixed Quality evaluator reviews each bundle separately in a fresh
   session using the same task and rubric. It must stop without scoring if
   identifying metadata is present. Complete and freeze all blind reviews
   before proceeding.
10. The project owner audits each anonymized Quality finding. Review one candidate at a time,
   with only its neutral bundle, task/criteria, deterministic evidence, and
   Quality findings. Record each disposition as confirmed, rejected, modified,
   or unable to verify with brief evidence.
   The owner has seen the assignment, so the audit is not blind; disclose this.
   Only verified defects enter the defect component; the human audit does not
   overwrite Quality's maintainability or architecture scores. Freeze all
   dispositions before proceeding; report human review separately from the
   weighted model score.
11. After the candidate runs, Quality reviews, and human finding audits for the
   task are frozen, Host asks the user to approve publishing neutral run
   branches and opening one PR per run, all linked to the shared GitHub Issue.
   Do not push or open PRs without that approval. Do not disclose model
   identity in PR metadata or review input.
12. Host presents the results, PR links, and model identities to
   the user. Record the selected model/candidate and run, weighted-score
   winner, whether they match, the user's rationale, and explicit integration
   approval. The human selection is not a weighted-score component. Merge only
   the selected run's PR after explicit approval.
13. Run regression checks, close the shared Issue through the selected PR or
    Host, and start the next task from the resulting approved commit.

If requirements change after the Issue is created, Host updates the Issue only
after user approval. All candidates affected by that change must receive the
same revised specification; disclose any run that cannot be repeated fairly.

The pilot follows the [project protocol](../docs/benchmark-protocol.md). Calculate its
pilot-only scores, but exclude them from final comparisons and winner
selection; the scored-benchmark selection and integration steps do not apply.
