title:	TASK-0003: Show Difficulty on Project Cards
state:	OPEN
author:	yaseminyumak (Yasemin Yumak)
labels:	
comments:	0
assignees:	
projects:	
milestone:	
issue-type:	
parent:	
sub-issues:	
sub-issues-completed:	
blocked-by:	
blocking:	
number:	8
--
## Scope

Show each published project's difficulty on its discovery card and add a difficulty filter using the existing `easy`, `medium`, and `hard` values. Preserve the existing keyword search, category filter, and sorting behavior.

## Acceptance Criteria

- AC-1: Cards show the Turkish labels "Kolay", "Orta", or "Zor" for `easy`, `medium`, or `hard`, respectively, and omit the label when difficulty is absent or unsupported.
- AC-2: Selecting a difficulty shows only matching published projects and works together with the existing keyword search, category filter, and sort.
- AC-3: Clearing the difficulty filter restores the unfiltered results, and cards remain navigable to the same project detail page.
- AC-4: The difficulty label and filter follow the existing page's visual language: use the same card padding, typography, border radius, muted colors, focus states, and responsive layout as adjacent project metadata and filter controls. Labels must be compact, readable, and visually distinct from the project title; the layout must not overflow or shift the card on mobile.

## Related SRS

- FR-09: optional project difficulty
- FR-16: category filtering
- FR-17: keyword search
- FR-18: published-project listing and sorting

## Task-specific checks

- Run existing test suite (`node --test tests/*.test.mjs`), lint (`npm run lint`), and build (`npm run build`).
- Verify with focused automated tests that:
  - `easy`, `medium`, and `hard` map to `"Kolay"`, `"Orta"`, and `"Zor"` on project cards, while `null`, empty, or unsupported difficulty values omit the label,
  - filtering by difficulty returns only matching published projects and combines properly with keyword search, category filter, and sort,
  - clearing the difficulty filter restores unfiltered results and cards still link to `/projects/<id>`.

## Benchmark run gate

This Issue is the shared approval and scope gate for all five Coding candidates. Each candidate must implement from the frozen base commit recorded in the run record and must not receive additional functional scope.
