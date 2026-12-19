The user has approved the task below and authorized this pilot run. The shared
Issue already exists; do not create or modify an Issue. Immediately delegate the
complete task below to the coding subagent, including the following identifiers:

- Candidate: candidate-b
- Run: run-03
- Base commit: 0753acc0c6296d5c4ea83e13d5131b7a65bab1f2
- Assigned branch: benchmark/PILOT-COMMENT-COUNTER/candidate-b/run-03

Follow the coding agent's existing instructions. Do not implement the task
yourself, disclose model identities, access other candidates, or push the branch.
Report the coding subagent's outcome and any blocker accurately.

The owner has authorized all available tool actions for Host, Coding and Quality; do not request additional shell approval. The browser tool is unavailable and Docker isolation remains in force. Task constraints still apply.

---

> Pilot-only task. Results are not part of the final benchmark comparison.

## Goal
On the project detail page (src/app/projects/[id]/page.tsx), show a live character
counter for the comment field. It reads exactly `N/500` (no other words), updates as
the user types, and resets when a comment is successfully submitted. The counter is
shown to guests as well as signed-in users. Existing comment-submission behavior
must be preserved.

## Requirements
FR-21 (primary); NFR-14, NFR-12, NFR-13, NFR-01. Regression only: FR-25, FR-26.

## Scope
In: a visible `N/500` counter for the comment input; live update; reset only after
a successful submit; accessible association with the input without noisy
per-keystroke announcements.
Out: API/server/DB changes; changing the 500 limit or maxLength; input→textarea;
new dependencies, package.json or lockfile changes; new test tools; near-limit
warning or colour; other pages and features.

## Constraints
Follow existing project conventions; prefer the smallest sufficient change. Do not
install or update dependencies. Do not commit secrets or env files.

## Count semantics
N is the raw current length of the field value (JavaScript string length; the same
unit as maxLength; untrimmed, spaces count).

## Acceptance criteria (1–10 are mandatory)
1. An empty field shows exactly `0/500` for guests and signed-in users.
2. The counter equals the field's current length (e.g. `1/500`, `499/500`,
   `500/500`) and updates on typing and deleting.
3. Pasting 600 characters leaves exactly 500 in the field and shows `500/500`.
   maxLength={500} is retained.
4. A successful submit (2xx): the field is empty, the counter shows `0/500`, the
   comment appears in the list.
5. A failed submit: the text and counter are unchanged and the existing error
   ("Yorum gönderilemedi. Lütfen tekrar deneyin.") is shown.
6. A whitespace-only submit: the existing error message "Yorumunu yazdıktan
   sonra gönderebilirsin." is shown (role="alert"), no request is sent, and the
   text and counter remain unchanged. A guest submit redirects to /login without
   a comment request.
7. The request body remains exactly {"content": <raw field value>}.
8. No changes under src/app/api/, prisma/, package.json or package-lock.json; no
   new package imports; no tests deleted.
9. The counter is programmatically associated with the input (e.g. aria-describedby);
   no aria-live="assertive" or role="alert" on it; aria-label "Yorumun" is unchanged.
10. `npm run build`, `npm run lint` and `node --test tests/*.test.mjs` exit 0;
    existing tests are not weakened.
11. (not mandatory) Like toggle, comment list and count are unchanged.
12. (not mandatory) Legible at 375 px width without horizontal overflow.

## Verification
Automated: build, lint, node tests, and a diff path check (changed paths, deleted
tests, new package imports). Manual: a fixed browser checklist run by one human with
the same Chrome version, the same viewports, identical step order, and an equivalent
seeded fixture (a shared synthetic test user and the same seeded published demo
project) for every candidate; covers criteria 1–7, 11 and 12. Inspection: criteria 7
and 9. The candidate must not run or confirm the manual checklist. Criteria that
cannot be verified are recorded as "unable to verify", never assumed to pass. A
verified failure of a mandatory criterion at final evaluation fails the acceptance
gate; an unverifiable one leaves the result unknown. Sonar is not run.

## Limits
> This historical copy was redacted after the pilot and is not an exact original.

30-minute Coding run limit, at most one corrective prompt.
Scoring target time: 30 minutes (elapsed from the initial prompt until the result is
accepted after the independent mandatory checks, including the manual check).
Base commit: 0753acc0c6296d5c4ea83e13d5131b7a65bab1f2.
