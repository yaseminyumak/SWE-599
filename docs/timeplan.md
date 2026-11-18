# ELCE ("A world made by hand") — Time Plan

## 1. Project Information

| Field | Value |
|-------|-------|
| Project title | ELCE - "A world made by hand" (niche social platform for craft enthusiasts) |
| Course | SWE 599 (Non-Thesis Master's Project) |
| Student | Yasemin Yumak |
| Core focus | Performance evaluation of agentic software development |

## 2. Problem Statement

ELCE addresses the fragmentation of craft knowledge and maker communities: hobbyists and artisans lack a single, structured platform to publish handmade projects with material/tool lists and step-by-step instructions, while craft enthusiasts lack a discoverable, community-driven place to learn and recreate. Beyond the product itself, the project serves as a case study for evaluating agentic (AI-driven) software development across selected SDLC tasks, comparing five coding models under equivalent, well-defined conditions.

## 3. Agentic Performance Evaluation Framework

### 3.1 OpenCode Workflow and Candidates

OpenCode is the development and benchmark environment. Host coordinates the
workflow, PM prepares a bounded task, Coding implements candidate solutions,
and Quality reviews anonymized results. The following five models are selected
as candidates through the GitHub Copilot provider in OpenCode:

| Model | OpenCode model ID |
|-------|-------------------|
| Claude Sonnet 5.5 | `github-copilot/claude-sonnet-5.5` |
| Claude Opus 5.5 | `github-copilot/claude-opus-5.5` |
| GPT-5.3-Codex | `github-copilot/gpt-5.3-codex` |
| GPT-6.1 Terra | `github-copilot/gpt-6.1-terra` |
| Gemini 4 Hydrogen | `github-copilot/gemini-4-hydrogen` |

These are representative models from widely used model families, not a claimed
popularity ranking. They were listed by `opencode models --standalone` on
November 18, 2026; listing does not prove that the account can run each model.
Verify access, model selection, permissions and applicable usage limits before
the benchmark. Availability depends on the account and may change; see
[GitHub's supported models](https://docs.github.com/en/copilot/reference/ai-models/supported-models).
The Copilot assistant in VS Code is used for learning and preparation; it is
not the benchmark harness, even though OpenCode uses the GitHub Copilot provider.

For each comparison, the user approves the task and acceptance criteria before
implementation. Candidates receive the same task and Coding instructions, start
from the same recorded base commit in isolated worktrees or checkouts, and use
equivalent permissions, environments and checks. Each candidate also needs an
independent SQLite database and upload directory with equivalent fixtures.
Quality reviews anonymized changes; objective checks are recorded separately.
The user selects a candidate and explicitly approves integration. Earlier work
is context, not a controlled comparison unless equivalent conditions and
evidence can be established.

The benchmark will initially use a semi-manual workflow: prepare and verify
isolation, model selection, checks and record collection before the progress
report, then run the pilot and approved tasks afterward. The current
configuration is an instruction scaffold, not an automated runner; manual
steps and missing capabilities must be reported honestly.
The number of repetitions and the measurement collection procedure must be
decided and documented before benchmark runs.
See the [preparation checklist and record template](../.opencode/README.md#semi-manual-preparation)
in the OpenCode benchmark guide.

### 3.2 Evaluation Criteria
Record the following for each task where applicable; unavailable measurements
are marked `unknown`, not estimated.
1. **Token & cost efficiency** — input/output tokens and financial cost per task, where available from actual telemetry.
2. **Time efficiency** — wall-clock time from prompt to accepted solution.
3. **Task success rate (correctness)** — per-task acceptance and build, lint, test or smoke-test outcomes; aggregate the proportion of tasks passing without manual code correction.
4. **Code quality and architecture** — TypeScript safety, separation of concerns and adherence to project conventions.
5. **Maintainability** — readability, modularity, ease of subsequent change (qualitative rubric).
6. **Iteration count** — number of corrective prompt rounds needed to reach acceptance.
7. **Defect rate** — number and severity of introduced defects found.
8. **Traceability** — completeness of task references, prompt history and evaluation evidence (NFR-16–NFR-19).

### 3.3 Weighted Score

The comparison score is out of 100 points:

| Criterion | Maximum points |
|---|---:|
| Task success | 35 |
| Code quality and maintainability | 25 |
| Introduced defects | 15 |
| Time efficiency | 15 |
| Corrective iterations | 10 |
| **Total** | **100** |

- A run earns all 35 task-success points only when every mandatory acceptance
  criterion and check passes without manual code correction. A verified
  mandatory failure at the final evaluation after the agreed corrective rounds
  gives the run a total score of 0, regardless of the other components. If
  manual code correction is needed to pass, record the original attempt as
  unsuccessful with a total score of 0. Corrective prompts are recorded
  separately; report first-attempt and final outcomes separately.
- A run blocked by infrastructure or with insufficient evidence is not
  automatically a model failure. Record the reason and mark its score
  `unknown`; do not turn missing measurements into zeros.
- Quality is evaluated blindly using the existing Quality rubric; deterministic
  test results remain separate. Defect scoring considers verified, newly
  introduced findings and their severity, not pre-existing findings.
- Report token/cost data where available and traceability separately; neither
  contributes to the weighted score. Present the score breakdown and raw
  evidence alongside any comparison, not an unexplained winner.
- The conversion and repetition aggregation rules are defined in the
  [approved scorecard](benchmark-scorecard.md). Before benchmark runs, freeze
  its version or hash and agree on task-specific time targets, mandatory checks,
  run limits, timeout policy and repetition count. Do not invent missing inputs
  or renormalize missing components.

### 3.4 Data Collection
- Save the approved task, SRS requirement IDs and acceptance criteria, then one
  immutable record per task and candidate under `.benchmark/` or a user-approved
  storage location. Include chronological prompts, response summaries,
  corrective iterations, base commit, model/tool details, environment, timings,
  available telemetry, outcomes and supporting evidence. Do not record secrets.
- Record checks and anonymized Quality reviews separately; distinguish missing
  evidence from failed checks. Aggregate comparable results in the final report.
- The scaffold does not persist records or collect telemetry automatically;
  document manual collection and do not claim runs or measurements without evidence.

## 4. Timeline and Milestones

| Date | Milestone | Work Content |
|------|-----------|--------------|
| Oct 30, 2026, 23:59 (fixed) | Work Plan submission | Define ELCE scope, initial architecture and agentic evaluation framework; submit work plan. Historical deadline; verify submission evidence separately. |
| Nov 8, 2026 (target) | Checkpoint 1 | Target for initial authentication, profiles and shared UI. Check existing implementation and evidence; do not assume completion or attribute it to a benchmark candidate. |
| Nov 15, 2026 (target) | Checkpoint 2 | Target for project CRUD, categories, media, materials, tools and steps. Check existing implementation and evidence; do not treat earlier work as a controlled run without records. |
| Nov 21, 2026 (target) | Benchmark preparation | Verify candidate access and selection, isolated OpenCode invocation, equivalent environments, checks and record collection. Define benchmark tasks, SRS references, acceptance criteria, repetitions and measurement procedures; review and approve the baseline and task specifications. Record any remaining limitations. |
| Nov 22, 2026, 23:59 (fixed) | Progress Report submission | Document verified product and preparation status, planned tasks and methodology; report unverified setup and missing data honestly. Submit the progress report before candidate implementation and comparison begins. |
| Nov 29, 2026 (target) | Checkpoint 3 | After the progress report, run a pilot on an approved task with equal conditions, capture evidence and resolve process issues. Begin comparable task runs only after preparation is verified. |
| Dec 6, 2026 (target) | Checkpoint 4 | Complete planned comparable runs where feasible; aggregate available metrics and anonymized reviews, document limitations, finalize supporting documentation and assess deployment readiness. |
| Dec 13, 2026, 23:59 (fixed) | Final Project submission | Submit final report/survey paper and final code revision; present the evidence-backed agent comparison and missing measurements; run final build/lint verification. |
| TBA | Final Presentation & Demo | Physical presentation and live demo on the announced poster day (mandatory) |

## 5. Notes

- Complete preparation before the submission deadline; reserve the due date for submission.
- Fixed dates are submission deadlines (23:59).
- Target dates are internal checkpoints and may shift; fixed dates may not.
- SWE 599 Final Presentation and Demo Deadline: TBA. You MUST present your SWE599 project and demo physically on the announced poster day.
