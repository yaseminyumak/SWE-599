# Performance Evaluation of Agentic Software Development

**Yasemin Yumak (2024719177)**  
Advisor: Assoc. Prof. Atay Özgövde  
SWE 599 — Master’s Capstone Project  
Boğaziçi University, Fall 2026  
December 20, 2026

## Contents

1. [Plan](#1-plan)
2. [Introduction](#2-introduction)
3. [Problem Definition](#3-problem-definition)
4. [Solutions](#4-solutions)
5. [Conclusion](#5-conclusion)
6. [References](#references)

## Abstract

This study compared five coding models on five feature requests for ELCE, a Turkish craft-sharing application. Each model attempted each task once under a common protocol. Independent checks confirmed that 24 of 25 implementations met the acceptance criteria. Claude Sonnet 5.5 achieved the highest mean score (92.05/100). GPT-6.1 Terra achieved the highest mean code quality score (23.0/25) and ranked first on both tasks involving private project state.

The product owner selected the highest-scoring implementation on two of five tasks. The owner’s observations highlighted inconsistencies in control placement and feedback even when the software met its functional requirements. The study contributes a working application, a reproducible scoring procedure and evidence for evaluating usability alongside functional correctness. The findings are specific to the tasks and configuration examined.

## 1. Plan

The project combined application development with an evaluation of coding agents. ELCE provided a common environment in which five models implemented features for makers and readers. The study tracked each change from the issue description to the integration decision.

The project schedule is summarized in Table 1.1.

**Table 1.1.** Milestones distinguish scheduled work from recorded outcomes.

| Milestone | Date in 2026 | Scope or recorded outcome |
| --- | --- | --- |
| Work plan | 30 October | Project scope, architecture and schedule due |
| Application baseline | 8–15 November | Planned authentication, profile and project work |
| Progress report | 21 November | Submitted the design and proposed comparison |
| Scored experiments | 20 December | Five tasks, five models and 25 recorded runs |
| Analysis | 20 December | Verified usage and calculated scores |
| Final report | 20 December | Submission deadline |
| Poster and demo | 21 December | Scheduled in-person presentation |

### 1.1 Task sequence and integration

The five tasks followed a common sequence. For each issue, the Host prepared a shared starting point, collected five independent implementations and checked each one against the same acceptance criteria. The owner then selected one implementation for integration.

Each selected implementation became part of the next task’s starting point.

#### Scope of the evidence

The analysis covers 25 runs, their checks and the five owner selections.

Table 1.2 connects the five benchmark tasks to the application. Each row identifies one issue and the commit integrated into ELCE. The five alternatives for each task remain traceable through the experiment records.

**Table 1.2. Benchmark tasks and integrated implementations.**

| Task ID | Issue | Scope summary | Integrated commit |
| --- | --- | --- | --- |
| TASK-0001 | [#5](https://github.com/yaseminyumak/SWE-599/issues/5) | Link each comment author to their public profile while preserving comment order and content. | [`06753968`](https://github.com/yaseminyumak/SWE-599/commit/06753968) |
| TASK-0002 | [#7](https://github.com/yaseminyumak/SWE-599/issues/7) | Restrict comment deletion to the author and refresh the list and count after deletion. | [`4dd665f4`](https://github.com/yaseminyumak/SWE-599/commit/4dd665f4) |
| TASK-0003 | [#8](https://github.com/yaseminyumak/SWE-599/issues/8) | Show localized difficulty labels and combine difficulty with category and text filters. | [`1f641c80`](https://github.com/yaseminyumak/SWE-599/commit/1f641c80) |
| TASK-0004 | [#9](https://github.com/yaseminyumak/SWE-599/issues/9) | Save published projects to a private list and keep the list in sync when a user removes an item. | [`420d005d`](https://github.com/yaseminyumak/SWE-599/commit/420d005d) |
| TASK-0005 | [#10](https://github.com/yaseminyumak/SWE-599/issues/10) | Save incomplete drafts privately, validate publication and allow the owner to withdraw a project. | [`6a269a53`](https://github.com/yaseminyumak/SWE-599/commit/6a269a53) |

The owner integrated the Codex implementations for the profile link and comment deletion, Sonnet for difficulty filtering, Gemini for saved projects and Terra for drafts.

## 2. Introduction

A maker can spend several sessions preparing a tutorial. Saving the first photograph should not publish an unfinished project. Publishing it later must make the project discoverable, and withdrawing it must remove public access. A coding agent can add a button in minutes while leaving one of these transitions incomplete.

This problem motivated the evaluation of agentic software development in ELCE. A model received an issue, inspected the repository, edited files and could run checks. Its output was a candidate change to a working application. The evaluation therefore had to account for the behavior of the changed system, the quality of its implementation and the resources used to produce it.

### 2.1 Research questions

RQ1. How often did each model satisfy the stated acceptance criteria, and which checks distinguished a working feature from an incomplete change?

RQ2. How did the models compare on maintainability, architectural fit and reported findings when one evaluator reviewed anonymized outputs?

RQ3. How did execution time, token consumption and estimated cost vary across models, and which models were most efficient among those that completed all five tasks?

RQ4. How often did the owner choose the highest-scoring candidate, and which interface details informed a different choice?

#### Main finding

Four models met the acceptance criteria on all five tasks. Sonnet ranked first on the three narrower changes. Terra ranked first on saved projects and draft publication, both of which required consistent state across multiple views. The sample supports a comparison of these implementations but cannot establish a general relationship between task size and model performance.

Chapter 3 defines the tasks and system constraints. Chapter 4 describes the implementation, experimental protocol and results. Chapter 5 discusses limitations and future work.

### 2.2 Related work

#### Repository tasks and executable evidence

Jimenez and colleagues introduced SWE-bench, a collection of 2,294 problems drawn from issues and pull requests across 12 Python repositories [1]. Their formulation ties an issue to a particular codebase. ELCE adopts that unit of work and records the starting commit for each issue. Its five features belong to one TypeScript application, so the comparison has a narrower scope. It adds observations about how the product owner chose among competing interfaces.

#### The interface available to the agent

Yang and colleagues studied how an agent’s interface to a computer affects its ability to navigate a repository, modify files and execute commands [2]. This makes the development environment a potential source of variation. ELCE uses the same OpenCode workflow, task description and correction limit within each comparison. The measured unit remains a model operating through that configuration. A different tool interface could change the outcome.

#### Cost as an evaluation dimension

Kapoor and colleagues argue that accuracy alone can conceal substantial differences in agent cost [3]. ELCE records the resources consumed by every coding session, including unsuccessful work. The score compares efficiency among successful deliveries. The raw records also allow a reader to study the expenditure on failed attempts, which would disappear if the report showed only normalized scores.

#### Limits of model-based review

Zheng and colleagues identify biases in language-model judging, including preferences related to position and verbosity [4]. Their setting was conversational evaluation. The numerical agreement estimates from that setting cannot be transferred directly to code review. Here, the reviewer received one anonymized candidate at a time. Executable checks determined acceptance, and a separate owner decision captured product preferences.

Together these studies motivate a distinction between what a candidate delivered, how a reviewer assessed the code, and which version a user wanted to keep.

## 3. Problem Definition

ELCE helps people document and discover handmade projects. A project can include a cover image, a description, materials with quantities, tools and ordered steps. Readers can browse projects in Turkish, search by material or text and open the profile of a maker. Registered users can follow makers, save projects and manage their own contributions.

### 3.1 Task requirements

The first two tasks concern identity. A reader needs a reliable path from a comment to its author, while deletion must be restricted to that author. The third task changes discovery. The final two tasks introduce personal state that must stay consistent across pages, accounts and visibility changes.

The five changes and their acceptance criteria are summarized in Table 3.1.

**Table 3.1.** T1–T5 denote TASK-0001 through TASK-0005. ACs are acceptance criteria.

| Task | Size | Required change | ACs |
| --- | --- | --- | --- |
| T1 | XS | Link a comment author to the correct public profile. | 2 |
| T2 | S | Allow only the author to delete a comment and update the displayed count. | 3 |
| T3 | M | Display difficulty and combine it with existing filters. | 4 |
| T4 | M+ | Save published projects and maintain a private saved list. | 5 |
| T5 | L | Save, edit, publish and withdraw private drafts. | 6 |

#### What constitutes completion

Each candidate faced the same criteria as its peers on that task. All applicable criteria had to pass without manual code correction. The size labels describe planned scope. They are not measurements of effort, and the tasks do not carry increasing weights.

For example, T2 requires both an appropriate control in the interface and an ownership check at the server. Hiding a delete button alone would leave the endpoint exposed. T5 extends this concern to every path through which another account could retrieve a draft.

### 3.2 System requirements and design

ELCE uses the Next.js 16 App Router with TypeScript and a Turkish interface styled with Tailwind CSS. Route handlers process requests, and Prisma 6 maps application records to SQLite. Local media storage supports a persistent demonstration environment.

The implementation assigns these constraints to the layers in Table 3.2.

**Table 3.2.** Responsibilities and examples of system constraints.

| Layer | Responsibility | Concrete invariant |
| --- | --- | --- |
| Pages and cards | Render projects, profiles, filters and controls. | The saved state follows the signed-in viewer. |
| Route handlers | Validate data and resolve the authenticated actor. | A caller cannot edit another maker’s draft. |
| Prisma and SQLite | Persist relationships and enforce unique keys. | A user and project pair has at most one saved record. |
| Media storage | Convert uploaded images to WebP and retain files. | The database and upload directory must be preserved together. |

#### Domain model

A User owns CraftProject records. Material, Tool and Step records describe the process. The pair of project identifier and step order is unique. Comment associates an author with a project. SavedProject and Like use separate user–project relationships, so bookmarking does not imply a public endorsement.

#### Visibility and authorization

A project has a publication status. The owner can retain incomplete draft content. Publication requires the project to satisfy the existing validation rules, including an image and a material with a quantity. Public listings and direct reads must enforce visibility even when a visitor knows a project identifier.

Authentication uses signed tokens and a revocation record for logout. The server checks ownership before mutation. This division of responsibility allows the interface to explain which actions are available while the server enforces the same boundary for direct requests.

#### Operational boundary

Uploaded media requires writable storage. Replacing an image does not automatically reclaim the old file. A long-running deployment would need a retention policy and coordinated database and media backups.

## 4. Solutions

### 4.1 Implementation and demonstration

Consider a maker preparing a ceramic cup tutorial. The form offers separate actions for keeping incomplete work and publishing a finished project. The following evidence comes from the selected Terra candidate for T5.

The creation form is shown in Figure 4.1.

![The Turkish creation form offers “Taslak olarak kaydet” (save as draft) and “Yayınla” (publish). Captured during the T5 candidate checks.](figures/draft-form.png)

*Figure 4.1. The Turkish creation form offers “Taslak olarak kaydet” (save as draft) and “Yayınla” (publish). Captured during the T5 candidate checks.*

#### A state transition checked at the server

The recorded check created a draft with HTTP 201 and updated it with HTTP 200. An incomplete publication request returned 400 and the database still contained a draft. After valid publication the status changed to PUBLISHED. The owner then withdrew the project, which returned to DRAFT and disappeared from discovery.

An unauthenticated edit returned 401 and a different user’s edit returned 403. The checks also covered public profile and direct project reads. The recorded 390-pixel viewport check found no horizontal overflow. These observations establish specific behaviors of the candidate shown here.

### 4.2 Experimental protocol

Figure 4.2 summarizes the procedure for one issue. The benchmark compared five implementations of each issue. The Host assigned the same task to five coding models and kept each candidate’s workspace separate. The runner then checked each output, and a fixed evaluator reviewed the anonymized evidence.

![Benchmark workflow](figures/benchmark-workflow.png)

*Figure 4.2. Experimental workflow for one task. Applying the procedure to five issues yielded 25 candidate runs.*

The engineering score and the integration decision served different purposes. The score summarized performance under a common rubric. The product owner selected the implementation to retain in ELCE. Each selection established the starting point for the next task.

#### One model assignment per task

The benchmark used five GitHub Copilot model identifiers through OpenCode 2.3.2. They were claude-sonnet-5.5, claude-opus-5.5, gpt-5.3-codex, gpt-6.1-terra and gemini-4-hydrogen. Each task produced one recorded implementation attempt per model. The resulting 25 observations comprise five matched comparisons. There were no repeated samples of the same combination of model and task.

The coding model varied within each task. The task served as a comparison block, so the five candidates shared its starting commit and acceptance criteria. Table 4.1 describes the roles and measures.

**Table 4.1. Benchmark experimental design.**

| Role | Responsibility | Status |
| --- | --- | --- |
| Coding model | Implements the shared task in an isolated workspace. | Independent variable |
| Product manager | Defines the issue, scope and acceptance criteria for all five candidates. | Fixed within each task |
| Host | Assigns the same instructions, time limit and correction policy. | Controlled procedure |
| Runner | Provides separate workspaces and fixtures, records time and executes the checks. | Controlled environment |
| Quality agent | Reviews one anonymized candidate at a time using the same model and rubric. | Fixed evaluator |
| Product owner | Selects the implementation to integrate after inspecting the alternatives. | Human decision outside the score |
| Outcome measures | Capture acceptance, quality, findings, duration, cost, tokens and corrections. | Dependent variables |

#### Time boundary and traceability

Elapsed time covered the coding session, including waits and any corrective round. Independent verification, Sonar analysis, code review and owner evaluation occurred outside this interval. Environment records identify Node.js 24.22.0 and npm 11.19.1. Parent and child session identifiers link each run to its usage records.

The reviewer used github-copilot/kimi-k3.1-pro. In T4 the initial Opus review flagged workspace paths and timing information in a test log. The Host sanitized the bundle and started a fresh review. This incident illustrates why neutral candidate labels alone cannot guarantee a blind comparison.

### 4.3 Scoring and measurement

The scorecard combines six components. Each task contributes equally to the model mean, and each candidate must meet all acceptance criteria to earn a positive total.

The scoring rules appear in Table 4.2.

**Table 4.2.** Six components sum to 100 points. Reference values are task specific.

| Component | Max. | Scoring rule |
| --- | --- | --- |
| Task success | 35 | All final criteria pass without manual correction. A verified failure with reliable timing sets the total to zero. |
| Code quality | 25 | 2.5 × (maintainability + architectural fit). Each dimension ranges from 0 to 5. |
| Review findings | 15 | Start at 15. Deduct 15, 8, 3 or 1 per blocker, high, medium or low finding. Stop at zero. |
| Time | 10 | 10 × shortest successful duration / own duration. |
| Estimated cost | 10 | 10 × lowest successful estimate / own estimate. |
| Corrections | 5 | Five points for no correction and 3.5 for one. |

#### Measurement and aggregation

The fastest and least expensive successful candidates can differ. A failed candidate receives no efficiency scores. Its zero total remains in the arithmetic mean of the five task scores. A missing measurement cannot be treated as zero. The calculation uses the full precision of the components before rounding each task total to two decimals.

Model identifiers, session links and timestamps matched all 25 runs. Message costs summed to the session estimate within one trillionth of a US dollar in every case. Invoice data were unavailable.

The measurements include corrective work. For example, the unsuccessful T5 Codex session consumed 2,848 input and 926 output tokens including its correction.

#### Rationale for Evaluation Weights

The score allocates 75 points to the delivered software and 25 to the effort and resources required. The allocation reflects project priorities. Its optimality was not tested.

Acceptance carries 35 points. A verified failure with reliable timing sets the total to zero because faster execution cannot compensate for a missing feature. Successful candidates all earn 35 points, so the other 65 determine their ranking.

The 25 quality points reward maintainable code and architectural fit equally because later features build on the selected implementation. The 15 findings points reflect specific risks. One blocker exhausts this component. A concern can affect both the overall assessment and the findings deduction.

Time and estimated cost each receive 10 points to balance turnaround and expenditure. Each reference comes from successful runs on that task. An incomplete implementation cannot lower the efficiency scores of working solutions.

Corrections account for five points. One correction costs 1.5 points. The penalty is limited because the extra time and expense already affect both efficiency scores.

### 4.4 Experimental results

The overall comparison appears in Figure 4.3.

![Mean scores for the five models. Each mean includes all five tasks.](figures/01-average.png)

*Figure 4.3. Mean scores for the five models. Each mean includes all five tasks.*

#### Completion and ranking

Twenty-four of 25 runs passed their task criteria. Sonnet, Terra, Opus and Gemini each completed five tasks. Codex completed four. Sonnet averaged 92.05 points, 2.85 ahead of Terra. Sonnet won T1 through T3, while Terra won T4 and T5. The overall leader therefore depended on the relative frequency of the two kinds of work in this task set.

The first three tasks involved navigating to an author, controlling comment deletion and filtering by difficulty. The selected T1 implementation retained comment order and linked the author’s identifier to the existing profile route. In T2 the checks covered ownership at both the delete control and the API. In T3 selecting the easy level returned two matches, combining it with a category returned one, and clearing all filters restored 20 published projects.

#### The effect of one failed delivery

Codex averaged 84.93 points on the four tasks it completed. Including the unsuccessful draft implementation reduced the mean to 67.94. The five-task mean captures the consequence of non-delivery. The conditional mean describes performance only when the model completed a task.

The two highest-ranked models each completed every task. Their difference arose from the distribution of review and efficiency points. Five observations per model cannot establish whether a small lead would persist on another sample.

### 4.5 Task outcomes and owner preferences

The owner’s selections are marked in Figure 4.4.

![Task scores. Outlines show the candidate chosen for integration. The red cell is the unsuccessful draft implementation.](figures/04-tasks.png)

*Figure 4.4. Task scores. Outlines show the candidate chosen for integration. The red cell is the unsuccessful draft implementation.*

#### What the owner preferred

The owner chose Codex for T1 and T2, Sonnet for T3, Gemini for T4 and Terra for T5. The choices matched the highest scores on T3 and T5. All five selected implementations met their task criteria.

On T2, the owner valued the placement and clarity of the delete action. On T4, the owner preferred Gemini because removing a saved item immediately updated the list and the empty state explained what to do next. These interactions mattered to the owner even when another candidate received a higher engineering score.

#### A concrete example of interaction quality

Gemini’s T4 checks repeated the save operation and found one database record. Repeating removal left zero. A different account could not remove the owner’s record. The browser checks also examined the pressed state of the save control on all 20 discovery cards and the project detail page.

The owner’s selection reflects the perceived suitability of a feature for ELCE. The weighted score also considers code structure, execution time and estimated cost. Agreement between the two measures therefore cannot establish the accuracy of the code reviewer.

### 4.6 Duration and estimated cost

Elapsed time is compared in Figure 4.5.

![Mean elapsed coding time over all attempts. A shorter run may still fail.](figures/02-duration.png)

*Figure 4.5. Mean elapsed coding time over all attempts. A shorter run may still fail.*

The corresponding cost estimates appear in Figure 4.6.

![Summed OpenCode estimates in USD for the same five attempts per model.](figures/03-cost.png)

*Figure 4.6. Summed OpenCode estimates in USD for the same five attempts per model.*

Codex had the shortest mean duration and the lowest aggregate estimate. Its T5 attempt lasted 41.562 seconds and cost an estimated USD 0.028834. It produced no change. This example explains why the efficiency comparison excludes failed deliveries while the resource totals retain them.

Among models with five successful deliveries, Sonnet had the shortest mean time at 68.96 seconds. Terra had the lowest estimated total at USD 0.695, close to Sonnet at USD 0.708. Terra averaged 191.92 seconds. Similar estimated expenditure therefore coincided with very different turnaround times.

On T5, Sonnet set the time reference at 117.222 seconds and Terra set the cost reference at USD 0.17457645. Terra earned 5.29 time points and 10 cost points. Its quality and findings scores added 37.5 points, enough to win the task.

### 4.7 Token use and caching

Input volume by category is shown in Figure 4.7.

![Five-task input totals include repeated context. Very small input segments may be narrower than one pixel.](figures/07-input-tokens.png)

*Figure 4.7. Five-task input totals include repeated context. Very small input segments may be narrower than one pixel.*

Across 408 assistant messages, the coding sessions recorded 16,523,066 input tokens including cache activity. Cache reads accounted for 15,509,742 of these tokens, about 94%. The remaining counts were 576,052 input tokens outside the cache categories and 437,272 cache writes.

The raw counters are reported in Table 4.3.

**Table 4.3.** Raw OpenCode counters summed across five sessions per model. Input excludes the two cache columns. Output and reasoning are reported separately.

| Model | Input | Cache read | Cache write | Output | Reasoning |
| --- | --- | --- | --- | --- | --- |
| Sonnet | 94 | 1,350,930 | 104,437 | 28,729 | 2,398 |
| Terra | 345 | 4,105,039 | 208,026 | 36,480 | 9,375 |
| Opus | 122 | 2,165,298 | 124,809 | 37,778 | 3,975 |
| Gemini | 485,338 | 6,479,579 | 0 | 60,047 | 48,555 |
| Codex | 90,153 | 1,408,896 | 0 | 14,126 | 0 |

Terra processed about three times as much input including cache activity as Sonnet, yet their estimated costs were close. A simple count of tokens gives each category the same weight. The recorded cost calculation uses different rates across models and token categories.

The five counters matched their respective session totals for every run. A zero in the reasoning column means that the provider recorded no tokens in that field. It cannot establish whether the model performed internal reasoning.

### 4.8 Code quality and test evidence

The two review components are compared in Figure 4.8.

![Mean points over all five runs per model. Higher findings points indicate smaller severity deductions. The panels use different maxima.](figures/05-quality.png)

*Figure 4.8. Mean points over all five runs per model. Higher findings points indicate smaller severity deductions. The panels use different maxima.*

Terra earned 23.0 of 25 quality points and 14.4 of 15 findings points on average. Sonnet earned 22.5 and 10.6. In T4 the reviewer reported inconsistent saved state on profile cards and a list that did not refresh after removal in Sonnet’s implementation. Its findings component fell to two points despite passing the task criteria.

#### Static analysis and review

All 25 Sonar scans recorded open issues. The score records attributed a new-code finding to two runs, one each for Opus and Gemini. The remaining 23 had no reported new-code findings. Historical findings explain why an open-issue count and a new-code count can differ. A Sonar finding included in the review contributes once to the findings list. There is no additional raw Sonar penalty.

#### Why the test suite and acceptance diverged

All 25 recorded builds and lint checks passed. Twenty-four test commands passed. The T4 Codex test command failed when Node could not resolve an import through the @/lib alias. The built application passed the separate live checks for the five criteria. The protocol retained both observations.

The reverse occurred on T5. The Codex output passed the existing test command but contained no file changes after the permitted correction. All six feature criteria failed. A green regression suite can coexist with a missing feature when the suite has no test for the requested behavior.

The two outcomes have different implications for verification. A failed import warrants investigation of the test environment. A missing feature requires an issue-specific test. For T5, a test can create a private draft, attempt publication from a different account and check both the response and the persisted state.

### 4.9 Interpretation of benchmark results

#### Why the two leading models scored differently

Sonnet and Terra completed all five tasks without a corrective prompt. Each therefore earned the same 40 points for acceptance and corrections on every task. Their ranking depended on the remaining 60 points.

Terra averaged 37.4 of 40 points for quality and findings, compared with 33.1 for Sonnet. Sonnet averaged 18.95 of 20 points for time and cost, compared with 11.80 for Terra. The 7.15-point efficiency advantage outweighed the 4.30-point review disadvantage. That accounts for the 2.85 points separating their overall means.

#### Performance by task type

On the profile link, comment deletion and difficulty filter, Sonnet averaged 97.88 and Terra 89.75. On saved projects and draft publication, Terra averaged 88.37 and Sonnet 83.30. A team working on private state could therefore test Terra first against its own access and persistence checks. Two tasks support that hypothesis, which needs replication.

Terra had a slightly lower total estimated cost than Sonnet but earned fewer cost points. The score compares each run with the cheapest successful delivery on that task. Sonnet set that reference on three tasks. Terra’s savings on the more expensive draft task mattered more to the total budget. Teams planning expenditure should use the dollar estimates alongside the normalized scores.

#### Performance across task scopes

All five models scored above 83 on each of the first three tasks. The 15 runs covering profile links, comment deletion and difficulty filtering averaged 90.06 points. The ten runs covering saved projects and draft publication averaged 72.50. Every model had a lower average on the last two tasks than on the first three.

The failed draft implementation accounts for part of this difference. The nine successful runs on the two larger tasks still averaged only 80.55. The decline was uneven. Terra’s mean fell by about 1.4 points, while Sonnet’s fell by about 14.6. These comparisons describe the five tasks in ELCE. They do not establish that greater complexity alone caused the lower scores.

The larger features required several views to agree after a change. Withdrawing a project, for example, must preserve the owner’s draft while removing it from public discovery and direct public access. A useful test follows one project through that transition and checks what both the owner and a second account can see.

#### Interface limitations in accepted implementations

The product owner identified recurring interface inconsistencies in otherwise functional implementations. In T2, the highest-scoring candidate enforced deletion permissions correctly, but the owner considered its button oversized and inconsistent with the existing color palette. In T3, one implementation repositioned the dropdown when the user changed the filter.

On T4, removing the last saved item made the entire section disappear in several implementations. The selected implementation kept the heading visible and offered a link back to discovery. That small detail confirmed the action and gave the user a clear next step. These observations reflect one owner’s assessment. The study did not measure how often other users encountered the same difficulties.

## 5. Conclusion

#### Main Contributions

The software contribution is a working extension of ELCE. Five integrated changes connect comments to author profiles, enforce comment ownership, support difficulty filtering, provide private bookmarks and allow makers to manage drafts. The selected implementations came from four coding models.

The methodological contribution is a traceable evaluation procedure. Each issue links a common starting commit and acceptance criteria to five candidate outputs, independent checks, anonymized reviews and resource measurements. The scoring script reproduces the 25 totals from stored evidence. Reconstructing the token counts requires the private session backup.

The empirical contribution is evidence that feature delivery, engineering quality and product preference can diverge. In T5, existing tests passed for an implementation that delivered no feature. In T4, all five implementations passed acceptance, yet the owner preferred the one that kept the saved list visible when empty. These cases identify two distinct checks for a development team: verify the requested behavior and inspect how users experience it.

#### Answers to the Research Questions

**Table 5.1. Research questions and principal findings. Ratings and scores are descriptive.**

| Question | Evidence from the five tasks |
| --- | --- |
| RQ1. Delivery | Sonnet, Terra, Opus and Gemini each passed five tasks. Codex passed four. Its T5 output passed regression tests but failed all six acceptance criteria. |
| RQ2. Code quality | Terra led in architectural fit (5.0/5) and retained the most findings points (14.4/15). Sonnet and Gemini shared the highest mean maintainability rating (4.4/5). |
| RQ3. Efficiency | Among models completing all five tasks, Sonnet had the shortest mean duration (68.96 s) and the lowest input volume including cache activity (1.46 million tokens). Terra had the lowest estimated total cost in this group (USD 0.695). |
| RQ4. Preference | The owner selected the highest-scoring candidate on two of five tasks, T3 and T5. In T2 and T4, control placement and feedback after an action influenced the choice. |

The results suggest a practical sequence for evaluating a proposed change. Verify the acceptance criteria first. Compare the quality and resource use of the successful candidates, then inspect the interaction in context. The score helps identify trade-offs, while the interface review can reveal requirements that the rubric leaves unspecified.

### 5.1 Challenges and threats to validity

#### Construct validity

The rubric combines observed behavior with judgment. A reviewer may lower a maintainability rating and also report a related finding. Both decisions can affect the score. A second independent reviewer could identify overlapping deductions. In the current results, a finding remains a reported concern unless an independent check establishes the defect.

The cost measure depends on the rates and token categories recorded by OpenCode. Cache reads may include the same context many times. The count is useful for replaying the estimate, but it cannot be read as unique source text or as a verified GitHub Copilot charge.

#### Internal validity

Each model received a separate workspace, database and uploads folder. Network and operating-system isolation during provider calls were unverified. The wall-clock boundary also includes dispatch overhead, provider latency and waits. Differences in elapsed time cannot be assigned exclusively to a model’s reasoning speed.

A single model evaluated code quality. Anonymization removed explicit model identifiers and timing data, although coding style could still reveal clues. One product owner assessed the interfaces. The study did not measure agreement between independent reviewers or collect usability data from a broader user group.

#### External validity

There was one run per model and task. The five tasks are related changes in one codebase, and the code selected after each task shaped the baseline for the next one. Later tasks differ in both scope and application state. The observed pattern cannot establish that task size caused the change in winner.

Time and cost scores depend on the best successful run within each task. A lower mean can therefore reflect larger differences among models. It cannot measure task difficulty on its own.

### 5.2 Implications for development

For comparable tasks, Sonnet merits further testing where turnaround time is a priority. Terra’s results on T4 and T5 motivate a separate evaluation of changes involving persistent state and privacy. Neither finding justifies a general recommendation across repositories.

T4 already required responsive feedback and an empty state. The wording left room for different interpretations. A more specific criterion would read, “After the owner removes the last saved project, the card disappears without a reload. The Saved Projects heading remains visible, followed by an empty-state message and a keyboard-accessible link to discovery.”

### 5.3 Open problems and future work

A follow-up experiment could compare three conditions for the same interface task. The first would use the existing brief. The second would specify observable screen behavior. The third would supplement those specifications with annotated desktop and mobile mockups. Comparing the latter two conditions would estimate the additional effect of visual guidance.

The study should randomize execution order, use fresh workspaces and repeat each condition. Independent reviewers unaware of the assigned condition could rate alignment, visual hierarchy and feedback. User errors, completion time and design rework would complement functional acceptance measures.

For ELCE, the next implementation priorities are automated privacy checks across every project read path and a media lifecycle policy for abandoned uploads. Both extend behaviors already exercised by the benchmark.

### 5.4 Project evidence and reproducibility

The repository records the design in docs/srs.md and the rubric in docs/benchmark-scorecard.md. Each task folder contains the acceptance checks, review and scores.

The score calculation and the generation of a new candidate are separate operations. To audit T5, for example, the reader can compare the six acceptance outcomes with the stored task score. The Codex record contains a passing test command and six failed criteria. Its total is zero. Its recorded duration and estimated cost remain available for analysis but do not set either efficiency reference.

For a successful candidate, the same records permit a numerical check. Terra required 221.529 seconds on T5. The shortest successful time was 117.222 seconds. Multiplying their ratio by ten yields 5.29 time points. Terra earned ten cost points, 35 acceptance points, 22.5 quality points, 15 findings points and five correction points. The resulting total is 92.79.

Run python3 .benchmark/rescore.py to verify all 25 scores using the stored CSV. Rebuilding the CSV requires the private OpenCode backup.

## References

[1]   Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press and Karthik Narasimhan. “SWE-bench: Can Language Models Resolve Real-World GitHub Issues?” arXiv:2310.06770, version 3, 2024.  
https://arxiv.org/abs/2310.06770v3

[2]   John Yang, Carlos E. Jimenez, Alexander Wettig, Kilian Lieret, Shunyu Yao, Karthik Narasimhan and Ofir Press. “SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering.” arXiv:2405.15793, version 3, 2024.  
https://arxiv.org/abs/2405.15793v3

[3]   Sayash Kapoor, Benedikt Stroebl, Zachary S. Siegel, Nitya Nadgir and Arvind Narayanan. “AI Agents That Matter.” arXiv:2407.01502, version 1, 2024.  
https://arxiv.org/abs/2407.01502v1

[4]   Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang, Zi Lin, Zhuohan Li, Dacheng Li, Eric P. Xing, Hao Zhang, Joseph E. Gonzalez and Ion Stoica. “Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena.” arXiv:2306.05685, version 4, 2023.  
https://arxiv.org/abs/2306.05685v4
