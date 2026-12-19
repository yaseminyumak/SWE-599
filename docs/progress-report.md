# ELCE — “Ellerimizle güzelleşen bir dünya.” — Progress Report

**Status:** Submitted to the advisor on November 21, 2026. The preserved
[submission](progress-report-submission.md) reflects that date; this working
copy includes later methodology decisions and does not establish that the pilot
or benchmark passed. Current rules are in the [project protocol](benchmark-protocol.md).

## 1. Project Information

| Field | Value |
|-------|-------|
| Capstone project | Performance Evaluation of Agentic Software Development |
| Advisor | Assoc. Prof. Atay Özgövde |
| Product / platform | ELCE — “Ellerimizle güzelleşen bir dünya.” (social platform for craft enthusiasts) |
| Course | SWE 599 — Master's Capstone Project |
| Semester | Fall 2026 |
| Student | Yasemin Yumak |
| Student ID | 2024719177 |

## 2. Problem Statement

ELCE addresses the fragmentation of craft knowledge and maker communities: hobbyists and artisans lack a single, structured platform to publish handmade projects with material/tool lists and step-by-step instructions, while craft enthusiasts lack a discoverable, community-driven place to learn and recreate. Beyond the product itself, the project serves as a case study for evaluating agentic (AI-driven) software development across selected SDLC tasks, comparing five coding models under equivalent, well-defined conditions.

### 2.1 System Description and Motivation

ELCE is a Turkish-language social platform for makers and craft enthusiasts.
Its Phase 1 MVP focuses on sharing and discovering craft projects, rather than
marketplace or workshop transactions. A project combines its creator's
description and images with materials, tools, and ordered instructions.
Visitors can explore public content, while authenticated users can publish
projects and participate in the community.

The accompanying research question is how selected coding models perform
when completing the same software-development tasks under controlled,
documented conditions. The application supplies a shared development context;
the comparison itself uses a separate benchmark process and does not imply
that earlier ELCE development was a controlled experiment.

### 2.2 Requirements

The [ELCE SRS](srs.md) is the source of product requirements. Its Phase 1
scope includes registration and authentication (FR-01 and FR-02), public
profiles and following (FR-03 and FR-07), owner-controlled project publishing
and management (FR-09, FR-10, FR-11 and FR-15), discovery and search
(FR-16 and FR-17), and likes and comments (FR-20 and FR-21). The SRS also
specifies authorization, input validation, Turkish interface content,
accessibility, and responsive presentation. Marketplace and workshop
capabilities are outside the current MVP.

The [Benchmark Requirements and Protocol](benchmark-requirements.md) records
the separate experimental process: common task requirements and baseline,
traceable interactions and checks, isolated candidate runs, blind Quality
review, and documented human selection. These process requirements
are not ELCE product functionality. The detailed specification and acceptance
criteria for TASK-0001 were confirmed approved by the owner on December 19,
2026, and recorded in shared GitHub Issue #4. Other proposed benchmark tasks
remain drafts and still require review and approval.

### 2.3 System Design

The application uses Next.js with the App Router and TypeScript for pages and
server routes, React and Tailwind CSS for the interface, and Prisma with SQLite
for persistence. Authentication uses JWT-based sessions, password hashing, and
database-backed session revocation. Project, user, follow, comment and like
relations are represented in the [Prisma schema](../prisma/schema.prisma).
Image uploads are converted to WebP and stored locally; this approach requires
a persistent writable filesystem and a backup of uploads alongside the
database. The application [README](../README.md) describes setup, features,
and storage limitations.

The experiment is designed around the Host, PM, Coding and Quality roles
described below. Isolation, evidence collection, review, and result calculation
follow the documented benchmark procedure.

### 2.4 Current Progress and Limitations

The repository contains the Phase 1 application, its SRS, Prisma schema and
migrations, and tests for registration, sessions, public profiles, and
project creation. The README documents authentication, public profiles,
project management, following, discovery, likes, and comments. The existence
of these files and features is not a claim that every SRS requirement has
passed acceptance testing; test, lint, and build results must be reported only
when independently run and recorded.

The repository also contains benchmark task topics, an approved scorecard,
agent instructions, and a pilot protocol. Craft-interest selection, saved
projects, and complete draft access restrictions are not implemented as
described in the README. Pilot task details and acceptance criteria will be
prepared by PM for user approval during the pilot.

The pilot and final benchmark had not been run as of this report's November
21, 2026 submission, and no model scores or comparison results are claimed
here. A December 19 protocol update uses separate host-local workspaces;
Docker and credential brokers are optional. Network and OS-level boundaries
remain unverified limitations, not launch prerequisites. Six account/model
preflights passed for TASK-0001, and candidate-a run-01 completed with build
and test environment blockers; the remaining candidate runs and Quality
reviews have not started. Pilot scores are excluded from the final benchmark
comparison. See the [project protocol](benchmark-protocol.md) and
[TASK-0001 preparation record](../.benchmark/tasks/TASK-0001-preparation.json)
for current rules and status.

## 3. Agentic Performance Evaluation Framework

### 3.1 OpenCode Workflow and Candidates

OpenCode is the development and benchmark environment. Host coordinates the
workflow, PM prepares a bounded task, Coding implements candidate solutions,
and Quality reviews anonymized results. The independent variable is the model
used by Coding. Five models are selected as coding candidates through the
GitHub Copilot provider in OpenCode:

| Model | OpenCode model ID |
|-------|-------------------|
| Claude Sonnet 5.5 | `github-copilot/claude-sonnet-5.5` |
| Claude Opus 5.5 | `github-copilot/claude-opus-5.5` |
| GPT-5.3-Codex | `github-copilot/gpt-5.3-codex` |
| GPT-6.1 Terra | `github-copilot/gpt-6.1-terra` |
| Gemini 4 Hydrogen | `github-copilot/gemini-4-hydrogen` |

These are representative models from widely used model families, not a claimed
popularity ranking. They were listed by `opencode models --standalone` on
November 18, 2026. Configure IDs and permissions during preparation.
Availability depends on the account and may change; see
[GitHub's supported models](https://docs.github.com/en/copilot/reference/ai-models/supported-models).
The Copilot assistant in VS Code is used for learning and preparation; it is
not the benchmark harness, even though OpenCode uses the GitHub Copilot provider.

### Fixed Quality evaluator

Use **Kimi K3.1 Pro** (`github-copilot/kimi-k3.1-pro`, Moonshot AI) as the fixed
Quality evaluator for every scored-task anonymized candidate review. It is not one of the five
Coding candidates and comes from a model family outside their Anthropic,
OpenAI, and Google families. This avoids a candidate reviewing its own work
and may reduce within-family evaluation bias; it does not eliminate
subjective or other reviewer bias. Quality remains a fixed evaluator, not a
sixth candidate.

On December 18, 2026, the owner approved this replacement after the original
`github-copilot/kimi-k3` returned a model-unavailable error. A standalone
probe of K3.1 Pro succeeded. The pilot's original evaluator and results remain
historical; do not treat reviews from the two evaluator versions as equivalent.
See [GitHub's supported models](https://docs.github.com/en/copilot/reference/ai-models/supported-models)
and [OpenCode's model documentation](https://opencode.ai/docs/models/).

### Roles and experimental variables

| Role / factor | Purpose | Compared across candidates? |
|---|---|---|
| Coding model | Implements the shared task; one of the five listed candidate models per run | **Yes — independent variable** |
| Host | Applies the same orchestration and approval workflow | No — held constant |
| PM / Product | Prepares the shared GitHub Issue, SRS references and acceptance criteria | No — held constant |
| Quality | Independently reviews each anonymized result with `github-copilot/kimi-k3.1-pro`, the same prompt and rubric | No — fixed evaluator |
| Outcome measures | Correctness, weighted score components, time, iterations, AI findings and available token/cost data | **Measured outcomes** |

Use the same approved task/Issue, SRS baseline, Coding instructions, base
commit, OpenCode configuration, tool permissions, environment, run limits,
checks and scorecard for all five coding candidates. Host, PM and Quality
coordinate the process; their performance is not part of this model comparison.
Freeze the selected Quality evaluator's exact model ID/version,
`github-copilot/kimi-k3.1-pro`, and prompt/rubric versions before runs. Do not change
the evaluator between candidate reviews. Do not compare reviews from different
evaluators as equivalent.

For each comparison, the user approves the task and acceptance criteria before
implementation. Candidates receive the same task and Coding instructions, start
from the same recorded base commit in isolated worktrees or checkouts, and use
equivalent permissions, environments and checks. Each candidate also needs an
independent SQLite database and `uploads` directory initialized from the same
approved fixtures; the working database and uploads are not to be accessed or
modified. Docker containers and credential brokers are optional. No
container, mount, sentinel, or fixture-hash comparison proof is a readiness
gate. Perform a lightweight workspace/working-directory and non-sensitive
fixture-presence check before each run.
PM drafts a GitHub Issue for each task; after the user approves its content,
PM creates one shared Issue for all candidates at Host's request. Every run
gets a neutral `benchmark/<TASK-ID>/<candidate-id>/<run-id>` branch in its
isolated checkout; candidate labels remain neutral. Coding commits its
implementation there and does not push while runs are underway.

Configure each Coding model explicitly in its isolated OpenCode configuration,
verify effective agents with `opencode debug agents`, then run account and
actual child-session model preflights through Host. Record parent/child
session IDs and observed model metadata. Keep credentials out of prompts,
source, logs, and exports; inspect and redact logs/exports before sharing.
After runs and blind
Quality reviews are frozen, score every AI-reported finding at its reported
severity without requiring a human finding audit. Treat findings as AI judgments,
not verified defects, and disclose possible overlap with Quality dimension
scores. After the reviews are frozen, Host
may publish run branches and open one PR per run linked to the shared Issue.
The user then sees the unblinded comparison, records the selected
candidate and implementation `run_id`, rationale (including whether the
candidate matches the score winner), and separately approves or declines
integration. Earlier work is context, not a
controlled comparison unless equivalent conditions and evidence can be
established.

The pilot exercised isolation, checks, and record collection separately from
scored runs. For TASK-0001, one run per model, the time-measurement method, and
other experiment inputs are frozen in its manifest. Each later task requires
its own approved repetition count and measurement procedure before runs.
See the [preparation checklist and record template](../.opencode/README.md#preparation)
in the OpenCode benchmark guide and the [project protocol](benchmark-protocol.md).

### 3.2 Evaluation Criteria
Record the following for each task where applicable; unavailable measurements
are marked `unknown`, not estimated.
1. **Token & cost efficiency** — input/output tokens and financial cost per task, where available from actual telemetry.
2. **Time efficiency** — Coding wall-clock time from the initial prompt to the final response and decision not to request another correction, or the run limit; later independent checks and UAT are excluded. Capture Harness start/end timestamps and `duration_s` automatically for future runs, and record `duration_source` as `harness_timer` or an explicit unverified reason. Do not use subagent/model text summaries or screenshots as timing evidence. Missing/unverifiable values remain `unknown`, not estimates. Compare each duration with the fastest verified duration for the same task, regardless of acceptance.
3. **Task success rate (correctness)** — per-task acceptance criteria outcomes, supported by applicable check results; aggregate the proportion of tasks passing without manual code correction.
4. **Code quality and architecture** — TypeScript safety, separation of concerns and adherence to project conventions.
5. **Maintainability** — readability, modularity, ease of subsequent change (qualitative rubric).
6. **Iteration count** — number of corrective prompt rounds needed to reach acceptance.
7. **Quality findings** — number and severity of AI-reported findings, without implying independent verification.
8. **Traceability** — completeness of task references, prompt history and
   evaluation evidence (BR-NFR-01–BR-NFR-05 in the
   [Benchmark Requirements and Protocol](benchmark-requirements.md)).
9. **Human selection** — the final user-selected candidate, its rationale, and whether it matches the weighted-score winner. Report separately; do not add points to the 100-point model score.

### 3.3 Weighted Score

The comparison score is out of 100 points:

| Criterion | Maximum points |
|---|---:|
| Task success | 35 |
| Code quality and maintainability | 25 |
| AI Quality findings | 15 |
| Time efficiency | 15 |
| Corrective iterations | 10 |
| **Total** | **100** |

- A run earns all 35 task-success points only when every acceptance
  criterion passes without manual code correction. A verified acceptance
  criterion failure at the final evaluation after the agreed corrective rounds
  gives the run a total score of 0 when its Coding duration is verified,
  regardless of the other components. If duration is unverified, the total
  is `unknown` and the acceptance failure remains recorded. If
  manual code correction is needed to pass, record the original attempt as
  unsuccessful and apply the same duration precedence. Corrective prompts are recorded
  separately; report first-attempt and final outcomes separately.
- A run blocked by infrastructure or with insufficient evidence is not
  automatically a model failure. Record the reason and mark its score
  `unknown`; do not turn missing measurements into zeros.
- Quality is evaluated blindly using the existing Quality rubric; deterministic
  test results remain separate. Score every AI-reported finding at its reported
  severity without a required human audit. Findings are not independently
  verified defects; their deductions can overlap with dimension scores.
- Record the eventual human selection and rationale separately; it is not a
  weighted-score component.
- Report token/cost data where available and traceability separately; neither
  contributes to the weighted score. Present the score breakdown and raw
  evidence alongside any comparison, not an unexplained winner.
- The conversion and repetition aggregation rules are defined in the
  [approved scorecard](benchmark-scorecard.md). Before benchmark runs, freeze
  its version or hash and agree on task-specific time targets, acceptance criteria,
  run limits, timeout policy and repetition count. Do not invent missing inputs
  or renormalize missing components.

### 3.4 Data Collection
- Save the approved task, SRS requirement IDs and acceptance criteria, one
  immutable record per candidate run, and an experiment-level manifest under
  `.benchmark/` or a user-approved storage location. Include chronological
  prompts, response summaries, corrective iterations, base commit, model/tool
  details, environment, timings, available telemetry, outcomes and supporting
  evidence. Do not record secrets.
- Record checks and anonymized Quality reviews separately; distinguish missing
  evidence from failed checks. Aggregate comparable results in the final report.
- Preserve frozen AI findings and severities, final selected
  candidate, score-winner match/mismatch, selection rationale, and integration
  approval as required reported outcomes outside the weighted score.

## 4. Timeline and Milestones

For course reporting, submission, and presentation requirements, see
[Reporting Rules](reporting-rules.md).

| Date | Milestone | Work Content |
|------|-----------|--------------|
| Oct 30, 2026, 23:59 (fixed) | Work Plan submission | Define ELCE scope, initial architecture and agentic evaluation framework; submit work plan. Historical deadline; verify submission evidence separately. |
| Nov 8, 2026 (target) | Checkpoint 1 | Target for initial authentication, profiles and shared UI. Check existing implementation and evidence; do not assume completion or attribute it to a benchmark candidate. |
| Nov 15, 2026 (target) | Checkpoint 2 | Target for project CRUD, categories, media, materials, tools and steps. Check existing implementation and evidence; do not treat earlier work as a controlled run without records. |
| Nov 21, 2026 (target) | Benchmark preparation | Configure selected model IDs and permissions; prepare separate workspaces, SQLite databases, and uploads from the same fixtures; prepare checks and records. Draft benchmark tasks, SRS references, acceptance criteria, and parameter ranges; review and approve the baseline and task specifications. |
| Nov 22, 2026, 23:59 (fixed) | Progress Report submission | Document verified product and preparation status, planned tasks and methodology; report unverified setup and missing data honestly. Submit before the pilot and scored comparison. |
| Nov 23–29, 2026 | Pilot week | After preparation and the progress report, run a disposable pilot. Exercise workspace setup, invocation, anonymization, record collection, and scoring. Document unverified network/OS boundaries as limitations; Docker and credential brokers are optional. Freeze all scored-run parameters before the benchmark week and exclude pilot scores from final model comparisons and averages. |
| Nov 30–Dec 6, 2026 | Benchmark week | Run the approved task(s) across the five Coding models under the frozen conditions. Capture each run and Quality review, then lock the blinded records. Disclose schedule or infrastructure deviations rather than treating incomplete runs as failures. |
| Dec 7–12, 2026 | Analysis and final preparation | Reconcile run records, calculate scorecard results, complete the human selection record, write the final report, prepare the poster presentation, and document limitations. |
| Dec 20, 2026, 23:59 (fixed) | Final Project submission | Submit final report/survey paper and final code revision; present the evidence-backed agent comparison and missing measurements; run final build/lint verification. |
| TBA | Final Presentation & Demo | Physical presentation and live demo on the announced poster day (mandatory) |

## 5. Notes

- Complete preparation before the submission deadline; reserve the due date for submission.
- Fixed dates are submission deadlines (23:59).
- Target dates are internal checkpoints and may shift; fixed dates may not.
- SWE 599 Final Presentation and Demo Deadline: TBA. You MUST present your SWE599 project and demo physically on the announced poster day.
