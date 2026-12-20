title:	TASK-0002: Delete Own Comment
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
number:	7
--
## Scope

Allow an authenticated user to delete their own comment from a project detail page. Comment moderation and deleting comments owned by other users are out of scope.

## Acceptance Criteria

- AC-1: An authenticated user sees a delete control only for their own comments.
- AC-2: The server permits deletion only when the authenticated user owns the comment; unauthenticated and non-owner requests are rejected.
- AC-3: After successful deletion, the comment disappears and the displayed comment count is updated. Other comments remain unchanged.

## Related SRS

- FR-21: comments
- FR-26: comment ownership
- NFR-06: authorization

## Task-specific checks

- Run existing test suite (`node --test tests/*.test.mjs`), lint (`npm run lint`), and build (`npm run build`).
- Verify with focused automated tests that:
  - unauthenticated requests to delete a comment are rejected (401),
  - non-owner requests to delete another user's comment are rejected (403),
  - the comment owner can delete their own comment while other comments remain intact,
  - the project detail UI renders a delete control only for comments owned by the authenticated user and updates both the comment list and displayed comment count after deletion.

## Benchmark run gate

This Issue is the shared approval and scope gate for all five Coding candidates. Each candidate must implement from the frozen base commit recorded in the run record and must not receive additional functional scope.

