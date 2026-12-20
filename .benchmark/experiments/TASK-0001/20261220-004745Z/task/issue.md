title:	TASK-0001: Open Commenter's Profile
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
number:	5
--
## Scope

On a project detail page, make each comment author's name link to that author's existing public profile. Do not change comment content, order, or visibility.

## Acceptance Criteria

- AC-1: Each rendered comment author's name links to the profile identified by that comment's author ID.
- AC-2: Following the link opens the correct profile; the comment text and displayed date remain unchanged.

## Related SRS

- FR-03: public user profile
- FR-21: comments

## Task-specific checks

- Run existing test suite and lint.
- Verify with focused tests or independent runtime evidence that comment author names render as links to the repository's existing public-profile route.
- Verify that comment content, display order, and date formatting remain unchanged.

## Benchmark run gate

This Issue is the shared approval and scope gate for all five Coding candidates. Each candidate must implement from the frozen base commit recorded in the run record and must not receive additional functional scope.

