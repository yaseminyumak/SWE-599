title:	TASK-0005: Save Draft, Publish and Unpublish Project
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
number:	10
--
## Scope

Allow an authenticated project owner to save incomplete projects as drafts, publish a valid project, and move a published project back to draft status. Drafts must remain private while published projects remain visible in discovery and public profiles.

## Acceptance Criteria

- AC-1: An authenticated user can create a project directly as a draft and later edit that draft. A draft can omit publication-only fields, but its existing content is persisted without loss.
- AC-2: A project can be published only when it satisfies all existing publication requirements. Invalid publication attempts return explicit validation errors and leave the persisted draft unchanged.
- AC-3: Only the owner can save, publish, or unpublish a project. Unauthenticated and non-owner requests are rejected by the server, and invalid state transitions do not partially update the project.
- AC-4: Drafts are visible only to their owner and do not appear in discovery, other users' public profiles, or direct public project responses. Published projects retain the existing discovery and detail behavior.
- AC-5: The owner can move a published project back to draft status and is warned before an action that changes public visibility. The returned state and profile/discovery listings are consistent after reload.
- AC-6: "Taslak olarak kaydet", "Yayınla", and "Yayından kaldır" actions use the existing form and destructive-action visual language, remain keyboard accessible and responsive, and provide clear loading, validation, success, error, and confirmation feedback without ambiguous or duplicate controls.

## Related SRS

- FR-03: public profile
- FR-09: project creation
- FR-10: project editing
- FR-15: project ownership
- FR-18: published-project listing
- NFR-06: authorization
- NFR-08: input validation
- NFR-09: data exposure

## Task-specific checks

- Run existing test suite (`node --test tests/*.test.mjs`), lint (`npm run lint`), and build (`npm run build`).
- Verify with focused automated tests that:
  - an authenticated user can create a DRAFT without publication-only fields (e.g., cover image or materials) and edit that draft without losing existing content,
  - publishing a draft that lacks required publication fields returns an explicit validation error (400) and leaves the persisted draft unchanged, while a valid draft can be published,
  - only the authenticated owner can save, publish, or unpublish a project; unauthenticated (401) and non-owner (403) requests are rejected and invalid state transitions do not partially mutate the project,
  - drafts are hidden from discovery (`GET /api/projects`), other users'/guests' profile responses (`GET /api/users/:id`), and direct public project detail responses (`GET /api/projects/:id`), while remaining visible to the owner,
  - moving a published project back to draft status updates persisted state and profile/discovery listings consistently, with confirmation warning before changing public visibility and accessible Turkish UI controls ("Taslak olarak kaydet", "Yayınla", "Yayından kaldır").

## Benchmark run gate

This Issue is the shared approval and scope gate for all five Coding candidates. Each candidate must implement from the frozen base commit recorded in the run record and must not receive additional functional scope.

