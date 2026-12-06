# Manual browser checklist — PILOT-COMMENT-COUNTER (draft-3 + user-approved address precondition)
Status: FROZEN for the manifest snapshot. The Issue #1 base was updated separately; incomplete evidence remains recorded as a risk.
Tester: the same human for every candidate. Coding agents never run or confirm this checklist. Contains no candidate/model/branch/commit info.

## Preconditions (record each in the evidence file)
1. Browser: the same Chrome for all candidates (pilot baseline: 159.0.8154.58 Official Build arm64); fresh profile/incognito; cache+cookies cleared per candidate.
2. Viewports: desktop 1280x800, mobile 375x812.
3. Fixture: candidate's own checkout/DB/uploads seeded from the frozen fixture (hash refs in setup/fixture-proposed-20261206.json); no credentials in records.
4. Server: `npm run dev` from the candidate checkout, same command every time. **Address: http://localhost:3000 for every candidate — same host name and same port. Do NOT use http://127.0.0.1:3000** (Next dev blocks dev resources for that origin and pages stay on "yükleniyor"). Record the base URL. Only one candidate server runs at a time.
5. Project: /projects/elce-demo-project-ceramics (same seeded published project).
6. Account: the shared synthetic test user from the Host-only recipe (private/fixture-recipe.json); log in via /login; never write credentials in any record/screenshot.
7. DevTools: Network tab open, "Preserve log" on; Console available.
8. Test strings: A499 = 499 x `a`; P600 = 600 x `b`.
9. The owner accepted the earlier-base offline pre-test; its original record was subsequently removed and the test was not repeated (setup/manual-preconditions-proposed-20261206.json). After every offline step set Network back to "No throttling".

Results per step: pass | fail | unable_to_verify (+ screenshot filename + notes). Do not infer later steps from an unexecutable one.

| Step | Action (desktop unless stated) | Expected | Criterion |
|---|---|---|---|
| S01 | Signed out, open /projects/elce-demo-project-ceramics | comment field shows counter exactly `0/500` | AC-1 |
| S02 | Type `abc` | `3/500` | AC-2 |
| S03 | Click "Yorum Yap" while signed out | redirect to /login; no request to /api/projects/elce-demo-project-ceramics/comments | AC-6 |
| S04 | On /login sign in as shared synthetic user; return to the project page | sign-in OK; page loads | precondition |
| S05 | Look at the empty comment field | `0/500` | AC-1 |
| S06 | Type `ab ` (a, b, space), then delete all | `3/500` then `0/500`; Console `document.querySelector('[aria-label="Yorumun"]').value.length` equals N each time | AC-2 |
| S07 | Paste A499 | `499/500`; console length 499 | AC-2 |
| S08 | Type one more `a`, then another `a` | `500/500`; after the second field unchanged, still `500/500` | AC-2, AC-3 |
| S09 | Clear; paste P600 | console length exactly 500; `500/500` | AC-3 |
| S10 | Clear; type 3 spaces; submit | error message "Yorumunu yazdıktan sonra gönderebilirsin." shown (role="alert"); no comment request; 3 spaces remain; `3/500` | AC-6 |
| S11 | Clear; type ` test-fail-1 ` (leading+trailing space, 13 chars); Network=Offline; submit | "Yorum gönderilemedi. Lütfen tekrar deneyin." shown; text remains; `13/500`; then set No throttling | AC-5 |
| S12 | Same text, submit online | field empty; `0/500`; comment listed; request payload exactly {"content":" test-fail-1 "} | AC-4, AC-7 |
| S13 | Elements: inspect counter and field | aria-label still `Yorumun`; field references counter (e.g. aria-describedby -> existing id); counter has no aria-live="assertive" and no role="alert"; screen-reader behaviour not tested (unable_to_verify) | AC-9 |
| S14 | Click like twice; compare comments heading count with list | like count changes then reverts; heading count equals listed comments | AC-11 |
| S15 | 375x812; type `abc` | counter readable; no horizontal scrollbar | AC-12 |
