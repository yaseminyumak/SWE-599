# SWE 599 — Initial Project Plan

## 1. Project Information

| Field | Value |
|---|---|
| Project title | Performance Evaluation of Agentic Software Development |
| Application | ELCE — “Ellerimizle güzelleşen bir dünya.” |
| Student | Yasemin Yumak, 2024719177 |
| Advisor | Assoc. Prof. Atay Özgövde |
| Course | SWE 599, Fall 2026 |

## 2. Problem Statement

Craft enthusiasts need a focused platform for discovering projects and
sharing the materials, tools, and steps behind handmade work. ELCE provides
this context for studying how five AI coding models perform comparable
software-development tasks under documented, equivalent conditions.

## 3. Timeline and Milestones

| Date | Milestone | Work Content |
|---|---|---|
| Oct 30, 2026, 23:59 (fixed) | Work plan due | Define the project scope, initial architecture, and source list. |
| Nov 8, 2026 (target) | Checkpoint 1 | Develop initial authentication, profiles, and shared UI. |
| Nov 15, 2026 (target) | Checkpoint 2 | Develop project management, media, materials, tools, and steps. |
| Nov 21, 2026 | Benchmark preparation baseline | Configure selected model IDs and permissions; prepare five separate workspaces from the frozen base with independent SQLite databases and `uploads` folders initialized from the same fixtures; prepare checks and records. Docker and credential brokers are optional. |
| Nov 21, 2026 | Progress report submitted | Submitted to the advisor. |
| Dec 5–6, 2026 (compressed target) | Pilot readiness | Approve the pilot task and Issue; verify workspace paths, working directories, non-sensitive fixtures, effective agent configuration, account access, and child-session model selection. |
| Dec 7–8, 2026 (compressed target) | Pilot | Run the approved pilot after required task and model preflights; complete checks, blind reviews, scoring, and records. Document unverified network/OS boundaries as limitations; Docker and credential brokers are not required. |
| Dec 9, 2026 (compressed target) | Scored-scope freeze | Approve the scored task set and Issues; freeze baselines, acceptance criteria, run limits, and scorecard inputs. |
| Dec 9–11, 2026 (compressed target) | Scored benchmark | Run the approved task set under frozen conditions; collect checks, reviews, and evidence. |
| Dec 12, 2026 (compressed target) | Analysis and finalization | Complete blind audits, scoring, analysis, final report, required materials, and final build/lint verification. |
| Dec 14–20, 2026 (target) | Poster and demo preparation | Prepare and rehearse the poster presentation and project demonstration. |
| Dec 20, 2026, 23:59 (fixed) | Final project due | Submit the final project report and associated required materials. |
| Dec 21, 2026, 19:00 (fixed) | Presentation and demo | Present the poster and demonstrate the project in person. |

The compressed target dates are historical planning targets, not claims of
completion. The five approved benchmark tasks (TASK-0001 through TASK-0005,
Issues #5 and #7–#10), described in the
[Benchmark Requirements and Protocol](benchmark-requirements.md), have been
executed across all five models (25 runs total), independently checked,
blind-reviewed by Quality, scored (v1.10 and retrospective v1.11), and
integrated on `main` after owner selection; see
[benchmark results](../.benchmark/results.md) and
[Coding token usage](../.benchmark/coding-tokens.md). Do not silently omit
required runs or evidence.
The benchmark-preparation and pilot wording above reflects the December 19
readiness revision: separate workspaces, databases, and uploads are required;
Docker, credential brokers, mount/sentinel proof, and fixture-hash comparisons
are not. Network/OS boundary verification is a limitation, not a launch gate.
Fixed dates are course deadlines; target dates are internal planning
milestones. See the [progress report](progress-report.md) and
[reporting rules](reporting-rules.md) for details.
