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
- Record unknown measurements as `unknown`; never estimate or invent them.
- Keep automated test outcomes separate from subjective review scores.
- Do not merge, cherry-pick, reset, push, or alter the user's main branch without
  explicit user approval.

## Task lifecycle
1. Host gathers the project context and the user's requested outcome.
2. PM turns the request into a bounded, testable task and identifies ambiguity.
3. User approves the task and acceptance criteria.
4. Host records the base commit and launches one isolated run per candidate.
5. All candidates receive identical task content and equivalent limits.
6. A deterministic evaluation stage runs the same checks on every candidate.
7. Quality reviews anonymized candidate outputs using the same rubric.
8. Host presents the comparison and asks the user to select/approve a candidate.
9. Only after approval may the selected change be integrated.
10. The next task starts from the resulting approved project commit.
