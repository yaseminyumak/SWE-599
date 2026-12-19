---
name: sonar-review
description: Runs and interprets the repository's existing SonarQube or SonarCloud static analysis for an anonymized benchmark candidate.
compatibility: Requires an existing project Sonar configuration and installed/authenticated scanner or CI integration.
---

# Sonar Static Analysis Review

## Goal
Analyze the current candidate's changes using the repository's existing
SonarQube/SonarCloud setup and provide evidence to the Quality agent.

## Steps
1. Inspect existing configuration and documented commands:
   - `sonar-project.properties`
   - Maven/Gradle configuration
   - .NET project or solution configuration
   - Makefile, package scripts, CI workflows, or repository documentation.
2. Identify the established analysis command and required environment.
3. Run only the existing, documented command when configuration and credentials
   are already available and execution is permitted.
4. Do not create credentials, guess server URLs, add tokens, modify quality
   profiles, change project settings, or invent scanner commands.
5. If analysis is unavailable, report `not_run` and the exact reason.
6. If results are available, capture:
   - Quality Gate status;
   - issue type and severity;
   - file and line;
   - whether each issue is new, pre-existing, or of unknown baseline status;
   - baseline/branch comparison availability.
7. Verify relevant findings in source code. A static-analysis warning is not
   automatically a confirmed defect.

## Baseline discipline
Prefer comparison against the exact task base commit or the repository's
configured new-code baseline. If no baseline comparison is available, do not
label findings as new; mark their baseline status as unknown.

## Boundaries
- Do not edit source code.
- Do not auto-fix findings.
- Do not change Sonar configuration.
- Do not expose secrets in logs or reports.
- Do not treat Quality Gate status as the sole review decision.
