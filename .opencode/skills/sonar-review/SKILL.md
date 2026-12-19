---
name: sonar-review
description: Reviews common-configuration Sonar analysis for an anonymized benchmark candidate.
compatibility: Requires Host-provided analysis evidence or an authorized, configured scanner and service.
---

# Sonar Static Analysis Review

## Goal
Review the current candidate's Sonar evidence from the common per-candidate
scan. The Host runs scans on frozen candidate outputs using the procedure in
the benchmark protocol.

## Steps
1. Inspect the Host-provided, anonymized evidence for the current candidate.
2. Do not access live candidate workspaces, create credentials, guess server
   URLs, add tokens, modify quality profiles, or change project settings.
3. If analysis or its result is unavailable, report `not_run` or `unknown`
   and the exact reason.
4. If results are available, capture:
   - Quality Gate status;
   - issue type and severity;
   - file and line;
   - whether each issue is new, pre-existing, or of unknown baseline status;
   - baseline/branch comparison availability.
5. Verify relevant findings in source code. A static-analysis warning is not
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
