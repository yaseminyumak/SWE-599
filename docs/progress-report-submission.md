# Performance Evaluation of Agentic Software Development

**Student:** Yasemin Yumak (2024719177)  
**Advisor:** Assoc. Prof. Atay Özgövde  
**Date:** November 21, 2026

## 1. Plan

The project schedule separates the application baseline and benchmark
preparation from the pilot, comparison, and final reporting stages.

| Task | Date |
|---|---|
| Work plan submission | October 30, 2026, 23:59 |
| Authentication and profile checkpoint | November 8, 2026 |
| Project management checkpoint | November 15, 2026 |
| Benchmark preparation | November 21, 2026 |
| Progress report submission | November 22, 2026, 23:59 |
| Pilot | Nov 23–29, 2026 |
| Benchmark runs | Nov 30–Dec 6, 2026 |
| Analysis, final report, and poster preparation | Dec 7–12, 2026 |
| Final project submission | December 13, 2026, 23:59 |
| In-person poster presentation and demo | To be announced |

## 2. Introduction

In AI-assisted software development, agents increasingly inspect a project,
use tools, and modify code in response to a task. Assessing such
systems requires more than examining a final code fragment: the requirements
given to an agent, its working environment, the checks applied to its output,
and the evidence retained for review can all affect the interpretation of a
result. This project investigates how selected coding models perform
software-development tasks when these conditions are specified and kept
equivalent.

The study is situated in ELCE, a Turkish-language platform for craft
enthusiasts and makers. Craft knowledge is often distributed across individual
posts and sources. ELCE addresses this problem by bringing projects, their
materials, and their instructions together in a community-oriented
application. The application also provides a concrete software context in
which coding agents can be assigned bounded development tasks.

The project has two related but distinct objectives. The first is to develop
the initial application and document its requirements and design. The second
is to establish an evidence-based method for comparing coding models on
selected tasks. Previous application development provides the starting point
for the study; it is not treated as a controlled model comparison.

### 2.1. Structure of the Report

Section 3 defines the application and its functional and non-functional
requirements. Section 4 discusses related work, the application design, and
the planned benchmark methodology. Section 5 summarizes the current state,
challenges, and planned future work.

## 3. Problem Definition

### 3.1. System Description

ELCE is designed as a social platform for discovering and sharing handmade
projects. A project brings together a title, description, craft category,
images, materials, tools, and ordered instructions. Visitors can explore
public projects and maker profiles. Registered users can create and manage
their projects, follow other makers, and interact with published projects
through likes and comments. The interface is presented in Turkish, while
technical identifiers are maintained in English.

The current scope is a Phase 1 minimum viable product. Marketplace
transactions, workshops, and reservations are outside this phase. The
application is intended to provide a coherent environment for craft
enthusiasts while remaining sufficiently bounded for the planned development
and evaluation work. The product scope and its requirements are described in
the ELCE software requirements specification (SRS) [1].

The benchmark is not an end-user feature of ELCE. It is a separate
experimental process in which coding agents receive approved tasks based on
the application. Its purpose is to examine task outcomes, implementation
quality, and the effort required to reach an accepted result. Consequently,
the product requirements and the benchmark-process requirements are
maintained separately [1, 2].

### 3.2. Functional Requirements

The SRS identifies requirements for registration, authentication, and
profiles. Users are expected to register with unique account identifiers,
sign in and out, manage their own profile information, and view public
profiles. Authenticated users can follow and unfollow other makers, while
the system prevents self-following.

Project-related requirements cover creation, editing, deletion, and display.
Only the project owner is authorized to modify or delete a project. A
published project requires a cover image and at least one material with a
quantity. Its detail view presents the project information and its ordered
instructions. Public discovery includes category filtering and keyword
search by project title, description, or material name.

Social interaction requirements include likes and comments on published
projects. Like records are unique for a user and project, and the identity
of a comment author is derived from the authenticated session. Guest
interaction attempts are expected to lead to an authentication prompt.
The detailed requirement identifiers and acceptance guidance are maintained
in the SRS [1].

### 3.3. Non-Functional and Process Requirements

The product requirements include authorization, input validation,
responsive presentation, accessible interaction, and clear feedback for
loading, empty, and error states. The Turkish-language interface is a
localization constraint. Existing project data and established behavior are
also expected to be preserved when new functionality is introduced.

The benchmark has additional process requirements [2]. Equivalent candidate
runs are intended to use the same approved task, baseline, acceptance
criteria, tool permissions, and checks. Prompts, outcomes, corrective
iterations, and relevant evaluation evidence are to be recorded
chronologically. A fixed evaluator reviews anonymized candidate outputs, and
the same human reviewer audits its findings before model identities are
revealed. These controls are intended to improve traceability and reduce
avoidable sources of evaluation bias; they do not eliminate subjective
judgment.

## 4. Solutions

### 4.1. Related Work

SWE-bench evaluates language models on repository-level tasks derived from
real GitHub issues and associated changes. It assesses generated patches
using tests associated with the relevant repository, emphasizing
execution-based evaluation in a realistic software context [3]. This
approach illustrates the importance of a concrete codebase and observable
task outcomes. The ELCE study similarly uses repository tasks and checks,
but it is a separate, smaller case study and does not claim comparability
with SWE-bench results.

Agentless investigates a different approach to repository-level issue
resolution: localization, repair, and patch validation are organized as
explicit stages rather than delegated to an autonomously planning agent.
Its authors also identify ambiguous or problematic issue descriptions in
the evaluated benchmark [4]. This finding supports careful task
specification and verification. Unlike Agentless, the proposed ELCE study
focuses on comparing Coding models within a fixed agent workflow; it does
not attempt to compare agent-based and agentless methods.

### 4.2. Application Design

The application uses Next.js with the App Router and TypeScript for the
web application and server routes. React components and Tailwind CSS support
the user interface. Server-side routes handle application operations such as
authentication, project management, and social interactions. Prisma provides
the data-access layer, and SQLite is used as the current relational database.
The repository includes the application code, database schema, and migration
history [5].

Authentication is implemented using password hashing and JSON Web Tokens.
Session revocation is stored in the database, and authenticated requests
check the revocation state. The data model represents users, projects,
materials, tools, ordered steps, follows, likes, and comments, along with
supporting records. Relationships and uniqueness constraints are defined in
the Prisma schema [5].

Image uploads are converted to WebP and stored on the local filesystem.
This design supports local development but requires persistent writable
storage in a deployment environment. The database and uploads require
coordinated backup, and the current storage approach is not suitable for a
serverless environment without additional changes [5].

### 4.3. Benchmark Design

The planned benchmark uses OpenCode as the agent environment. Four roles
separate orchestration, task definition, implementation, and review. Host
coordinates the workflow; PM prepares the task and its shared issue; Coding
implements an approved task; and Quality reviews an anonymized implementation.
OpenCode supports configured agents and child sessions, but a configured
model is not by itself evidence that a particular child session used that
model [6].

The independent variable is the Coding model. Five candidates have been
selected through the GitHub Copilot provider: Claude Sonnet 5.5, Claude Opus
5.5, GPT-5.3-Codex, GPT-6.1 Terra, and Gemini 4 Hydrogen. Kimi K3 has been
selected as the fixed Quality evaluator. It is not a sixth Coding candidate.
Its distinct model family avoids direct self-review, although it does not
remove evaluator bias. Access to these models and the actual models used by
child sessions remain to be verified during the pilot.

The following factors define the planned comparison. The Coding model varies,
whereas the remaining listed factors are held constant or equivalent across
candidate runs.

| Factor | Role in comparison |
|---|---|
| Coding model | Independent variable |
| Task and acceptance criteria | Fixed for each task |
| Base commit | Fixed for each task |
| Test data and fixtures | Equivalent across candidates |
| Coding instructions and tool permissions | Fixed across candidates |
| Runtime environment and checks | Equivalent across candidates |
| Host and PM procedures | Fixed across candidates |
| Quality evaluator, prompt, and rubric | Fixed across candidates |

For each approved task, candidate implementations are planned to start from
the same recorded commit in isolated environments with equivalent fixtures.
Each run receives a neutral identifier and retains its own prompts, results,
checks, and evidence. An anonymized review bundle is then evaluated in a
separate Quality session. Human review of findings takes place before the
candidate-to-model mapping is disclosed. Publication and integration of an
implementation require separate approval [2].

### 4.4. Evaluation Plan

The planned evaluation combines objective checks with a fixed review rubric.
Applicable observations include task success, elapsed time, corrective
iterations, introduced defects, maintainability, architectural fit, and
traceability. Token usage and financial cost are recorded separately when
reliable provider telemetry is available.

The approved scorecard [7] assigns a maximum of 100 points across the
following evaluation criteria.

| Evaluation criterion | Maximum points |
|---|---:|
| Task success | 35 |
| Code quality and maintainability | 25 |
| Introduced defects | 15 |
| Time efficiency | 15 |
| Corrective iterations | 10 |
| Total | 100 |

A verified failure of a mandatory criterion at final evaluation gives the
run a total of zero.
An infrastructure-blocked run or a run with insufficient evidence is
reported as unknown rather than automatically treated as a model failure.
Human assessment and the final implementation choice are documented
separately from the weighted score.

A preliminary pilot is planned around a live character counter for the
existing comment field. The detailed task and acceptance criteria will be
prepared for approval during the pilot. The pilot is intended to exercise
model selection, isolation, checks, blind review, scoring, and record
collection. Pilot scores will be retained for that purpose but excluded from
the final comparison of the five models [8].

## 5. Conclusion

The repository contains an application implementation, the Phase 1 SRS,
the database schema and migrations, and test files covering registration,
sessions, public profiles, and project creation [1, 5]. The documented
application features include authentication, profiles, project publishing
and management, following, discovery, likes, and comments. The existence of
these implementations and tests does not establish that every requirement
has passed acceptance testing. No new build, lint, or test results are
asserted in this report.

The benchmark requirements, task topics, scorecard, agent instructions, and
pilot protocol have been documented. No pilot or benchmark results are claimed
in this progress report.

### 5.1. Challenges

Equivalent execution conditions remain an important methodological challenge.
At the November 21 submission date, network-enabled candidate isolation and
credential handling were open issues. That planned readiness approach was
superseded by the December 19 protocol update below. Candidate creation,
evidence collection, anonymization, and reporting remain methodological
challenges.

### Post-submission protocol update — December 19, 2026

The current readiness procedure uses five separate workspaces from the frozen
base, prepared as independent Git worktrees or clean copies. Each workspace
has its own SQLite database and `uploads` folder initialized from the same
approved seed and fixtures; the working database and uploads must not be
accessed, copied over, or modified. Docker containers and credential brokers
are optional. No Docker, broker, mount/sentinel proof, or fixture-hash
comparison is a launch requirement. Perform a lightweight check of workspace
path, working directory, database/uploads locations, and non-sensitive fixture
presence. Network and OS-boundary verification remains a documented
limitation, not a launch gate.

Candidate labels remain neutral and run branches use
`benchmark/<TASK-ID>/<candidate-id>/<run-id>`. Configure the Coding model
explicitly, verify the effective agents with `opencode debug agents`, and
launch Coding and Quality through Host child sessions. Verify account access
and actual child-session model selection in separate preflights; record parent
and child session IDs and observed model metadata. Keep credentials out of
prompts, source, logs, and exports; inspect and redact transcripts and logs
before retaining or sharing them.

Several application limitations remain. Craft-interest selection and
saved-project functionality are not yet implemented. Public profiles and the
project listing exclude drafts, but draft access restrictions across other
project APIs are not yet complete [5].

### 5.2. Open Problems and Future Work

Detailed benchmark task specifications and acceptance criteria require
approval. The next planned stage is the pilot, followed by the benchmark
only if its prerequisites are satisfied. The project schedule allocates the
week of November 23 to the pilot and the week of November 30 to benchmark
runs; these are targets rather than claims of completion. Analysis, the final
report, and poster and demonstration preparation are planned for December.

Future work includes verifying the remaining isolation and measurement
controls, completing approved tasks, analyzing the resulting evidence, and
addressing product limitations identified through implementation and review.
The scope and number of final benchmark tasks and repetitions remain to be
agreed before measured runs.

## References

[1] Y. Yumak, *ELCE Software Requirements Specification*, version 1.17,
November 20, 2026.

[2] ELCE Project, *Benchmark Requirements and Protocol*, version 0.8,
November 21, 2026.

[3] C. E. Jimenez, J. Yang, A. Wettig, S. Yao, K. Pei, O. Press, and K.
Narasimhan, “SWE-bench: Can Language Models Resolve Real-World GitHub
Issues?,” *International Conference on Learning Representations*, 2024,
https://doi.org/10.48550/arXiv.2310.06770.

[4] C. S. Xia, Y. Deng, S. Dunn, and L. Zhang, “Agentless: Demystifying
LLM-based Software Engineering Agents,” arXiv:2407.01489, 2024,
https://doi.org/10.48550/arXiv.2407.01489.

[5] ELCE Project, *ELCE Project Repository*, application README, source code,
Prisma schema, migrations, and tests, accessed November 21, 2026.

[6] OpenCode, “Agents,” https://opencode.ai/docs/agents/, accessed
November 21, 2026.

[7] ELCE Project, *Benchmark Scorecard*, version 1.1, November 19, 2026.

[8] ELCE Project, *Pilot Protocol*, project documentation, November 21, 2026.
