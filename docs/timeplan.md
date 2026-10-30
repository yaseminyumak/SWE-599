# ELCE ("A world made by hand") — Time Plan

## 1. Project Information

| Field | Value |
|-------|-------|
| Project title | ELCE - "A world made by hand" (niche social platform for craft enthusiasts) |
| Course | SWE 599 (Non-Thesis Master's Project) |
| Student | Yasemin Yumak |
| Core focus | Performance evaluation of agentic software development |

## 2. Problem Statement

ELCE addresses the fragmentation of craft knowledge and maker communities: hobbyists and artisans lack a single, structured platform to publish handmade projects with material/tool lists and step-by-step instructions, while craft enthusiasts lack a discoverable, community-driven place to learn and recreate. Beyond the product itself, the project serves as a controlled case study for evaluating agentic (AI-driven) software development across the full SDLC, comparing a free-plan agent against a paid-plan agent under identical, well-defined criteria.

## 3. Agentic Performance Evaluation Framework

### 3.1 Agents Under Evaluation
| Agent | Plan | Role in Study |
|-------|------|---------------|
| Agent A | Free plan (current) | Baseline agent used for initial scaffolding, refactoring and feature implementation |
| Agent B | Paid plan | Second agent used to re-implement/extend selected tasks for comparison |

Both agents are given the same prompts, codebase context and acceptance criteria for each task; results are recorded per task in `docs/ai-prompts/`.

### 3.2 Evaluation Criteria (must be measured for every task)
1. **Token & cost efficiency** — prompt/completion tokens, total tokens, financial credit usage per task and per SDLC phase.
2. **Time efficiency** — wall-clock time from prompt to accepted solution.
3. **Correctness** — build success, lint/type-check pass, runtime smoke-test pass.
4. **Code quality** — adherence to clean architecture, TypeScript safety, Tailwind standards, naming/structure consistency.
5. **Maintainability** — readability, modularity, ease of subsequent change (qualitative rubric).
6. **Iteration count** — number of prompt rounds / corrections needed to reach acceptance.
7. **Defect rate** — bugs/regressions introduced and caught.
8. **Traceability** — completeness of logged prompts, revisions and metrics (NFR-01/NFR-02).

### 3.3 Data Collection
- Per-task log files under `docs/ai-prompts/` (prompt, agent, plan tier, tokens, cost, duration, outcome, notes).
- Aggregated comparison table in the final report (free vs. paid).

## 4. Timeline and Milestones

| Date | Milestone | Work Content |
|------|-----------|--------------|
| Oct 30, 2026, 23:59 (fixed) | Work Plan submission | Submit work plan; define ELCE scope (auth, profiles, craft project publishing, material/tool lists, ordered steps, likes/comments, search/filtering); agentic evaluation framework; scaffold Next.js + Prisma app; initial schema (User, CraftProject, Material, Tool, Step, Like, Comment); prompt-logging setup |
| Nov 8, 2026 (target) | Checkpoint 1 finalized | Agent A implements authentication (register/login/JWT, httpOnly cookie), user profiles, base UI components (Button, Input, Card, Badge), layout/header; record tokens/cost/time/iterations for Agent A |
| Nov 15, 2026 (target) | Checkpoint 2 finalized | Agent A implements craft project CRUD, category & media URLs, structured material/tool lists, ordered step-by-step instructions, project detail & edit pages, profile pages; record metrics |
| Nov 22, 2026, 23:59 (fixed) | Progress Report submission | Social features (likes toggle, comments), search & category filtering, API + UI integration, seed data, smoke tests; Agent A metrics collected; comparison methodology defined; progress report document |
| Nov 29, 2026 (target) | Checkpoint 3 finalized | Agent B re-implements selected tasks (auth or project module) under same prompts; refactoring, TypeScript safety, Tailwind polish, edge cases, unit/integration tests; Agent A vs. Agent B comparison draft; record metrics for Agent B |
| Dec 6, 2026 (target) | Checkpoint 4 finalized | Aggregate metrics (tokens, cost, time, iterations, defects), comparison analysis, documentation finalization (README, time plan, prompt logs), deployment readiness |
| Dec 13, 2026, 23:59 (fixed) | Final Project submission | Final report/survey paper, final code revision, complete agentic evaluation metrics and comparison, final build/lint verification |
| TBA | Final Presentation & Demo | Physical presentation and live demo on the announced poster day (mandatory) |

## 5. Notes

- Work is finalized on the due date day; the due date is used for submission only.
- Fixed dates are submission deadlines (23:59).
- Target dates are internal checkpoints and may shift; fixed dates may not.
- SWE 599 Final Presentation and Demo Deadline: TBA. You MUST present your SWE599 project and demo physically on the announced poster day.
