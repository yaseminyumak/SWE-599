title:	TASK-0004: Save and View Saved Projects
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
number:	9
--
## Scope

Allow an authenticated user to save or unsave published projects and view their saved projects from a private section of their own profile. Other users must not be able to view or modify that saved-project list.

## Acceptance Criteria

- AC-1: An authenticated user can save and unsave a published project; the same user-project pair cannot be saved twice, and repeated requests do not corrupt the persisted state.
- AC-2: The server rejects unauthenticated save requests and prevents a user from creating or deleting another user's saved-project records.
- AC-3: The card and detail page display an accurate saved/unsaved state immediately after a successful action, without losing the project's other interactive state.
- AC-4: The owner sees saved published projects in a private "Kaydedilenler" section of their profile; another user's profile omits this section, and unpublished or deleted projects are not listed.
- AC-5: The save control uses the existing card and detail-page visual language, remains keyboard accessible and touch-friendly, provides visible saved and unsaved states, and presents responsive loading, error, and empty states without layout shift.

## Related SRS

- FR-03: public profile
- FR-13: project detail
- NFR-06: authorization
- NFR-09: data exposure
- NFR-11: keyboard access
- NFR-14: accessible feedback
- NFR-15: touch usability

## Task-specific checks

- Run existing test suite (`node --test tests/*.test.mjs`), lint (`npm run lint`), and build (`npm run build`).
- Verify with focused automated tests that:
  - unauthenticated save/unsave requests are rejected (401), and a user cannot create, view, or delete another user's saved-project records,
  - saving and unsaving a published project is idempotent (repeated save/unsave does not create duplicates or corrupt persisted state), and unpublished/non-existent projects cannot be saved,
  - saved published projects are returned/shown only in the owner's private "Kaydedilenler" profile section, omitted for other users/guests, and exclude unpublished or deleted projects,
  - project cards and project detail pages reflect the saved/unsaved state immediately after save/unsave without losing other interactive state, with accessible loading/error/empty states.

## Benchmark run gate

This Issue is the shared approval and scope gate for all five Coding candidates. Each candidate must implement from the frozen base commit recorded in the run record and must not receive additional functional scope.

