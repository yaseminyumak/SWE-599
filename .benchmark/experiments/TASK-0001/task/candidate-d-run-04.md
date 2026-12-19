The owner approved this task and authorized candidate runs. Delegate the complete task below to the Coding subagent. Do not implement it yourself, disclose model identities, access other candidates, change the Issue, or push the branch.

Candidate: candidate-d
Run: run-04
Base commit: ec52c3867fab383f9b2e5b56f2b5ca4aebcc374b
Assigned branch: benchmark/TASK-0001/candidate-d/run-04

Use the existing Coding instructions. The Coding run limit is 30 minutes, with at most one corrective prompt. Do not install dependencies. Use only the isolated workspace and synthetic data. Report the outcome and blockers accurately.

---

## Summary

Make the followers and following counts on public profiles open read-only
lists, including when a count is zero. Signed-in users can view the lists;
guests see a sign-in or registration prompt and receive no list contents.

## Relevant SRS requirements

FR-03, FR-07, FR-25, NFR-06, NFR-08, NFR-09, UI-03, UI-04, UI-06, NFR-11,
NFR-12, NFR-01.

## Scope

- Show the existing follower and following counts on public profiles; each
  count opens the corresponding list.
- Keep list access authenticated and enforce it on the server.
- Show the profile owner's username as the list heading, without `@`. If the
  username is blank, use their display name; if both are blank, use `Kullanıcı`.
  Treat missing, empty, and whitespace-only values as blank.
- Show a separate visible `Takipçiler` or `Takip edilenler` label.
- Show each person's avatar and username, falling back to their display name
  when the username is absent. Both link to that person's profile.
- Order the lists by most recent follow first and paginate with 20 people per
  page.
- Provide loading, empty, and error states, Turkish text, keyboard access,
  visible focus, and a responsive layout.

### Out of scope

- Follow or unfollow controls within the lists; existing profile controls
  remain unchanged.
- Returning to the requested list after login or registration; existing
  authentication redirects remain unchanged.
- Additional retry rules or navigation from the error state.
- Private accounts, hidden profiles or lists, blocking, search, recommendations,
  notifications, and changes to other features.
- Changes to the Follow schema, follow semantics, count values, or existing
  `GET /api/users/[id]` response fields; new dependencies or a profile redesign.

## Acceptance criteria

1. Follower and following counts remain visible to everyone and match existing
   profile data. Every count, including zero, is clickable. A signed-in user
   opens the matching list or its empty state. A guest sees a Turkish sign-in
   and registration prompt, opens no list, and receives no list contents.
2. Authenticated requests can read either list for any existing profile.
   Unauthenticated requests receive 401 without list contents; requests for
   nonexistent profiles receive 404.
3. Each list shows the profile owner's username without `@`, or their display
   name if the username is blank, or `Kullanıcı` if both are blank. A separate
   visible label identifies the list as `Takipçiler` or `Takip edilenler`.
4. Followers and following contain the correct people, newest follow first.
   Each row shows the person's avatar and username, or display name if there
   is no username. Avatar and name link to their profile. Email, password, and
   biography are not included in the list.
5. A page contains at most 20 people, with no duplicates or omissions across
   pages. `Önceki` and `Sonraki` appear only for lists exceeding 20 people;
   the first and last page disable the unavailable direction. Empty lists
   show an empty state without pagination.
6. An invalid, nonexistent, or failed page shows a Turkish error message and
   a `Tekrar Dene` control, without rows or pagination controls.
7. Loading, empty, and error states are present. Counts, row links, pagination,
   and retry are keyboard-operable with visible focus and accessible names.
   Desktop and mobile layouts work without horizontal overflow. New
   user-visible text is Turkish.
8. `npm run build`, `npm run lint`, and `node --test tests/*.test.mjs` each
   exit successfully.

## Verification

Run the commands above. Check guest and signed-in access; zero, one, 20, and
21-person lists; heading fallbacks; both relationship directions; ordering;
invalid pages and a fetch failure; keyboard operation; and desktop and mobile
layouts. Use isolated demo data, not working data or credentials.

## Environment

Builds may require network access for Google Fonts. Follow existing project
conventions and prefer the smallest sufficient solution.
