# Open work after Phase 9

Written 14 Dec 2026 from `review.md` §3, the Phase 7 and 8 carry-overs and the Phase 9 handoff. Each ticket gives the reason, a check that proves it done, and a rough size (S: under an hour, M: half a day, L: more). Nothing here blocks shipping: every item was rated severity 2 or lower, or it is a check that needs a real device.

## Needs a real phone (checks, not code)

**T1. Swipe-to-close the meaning sheet with a real finger.** S
Why: it was tested only with synthesized touch, and scroll inside the sheet can compete with the drag.
Done when: on an iPhone (Safari) and an Android phone (Chrome), a pull of 80px or a quick flick closes the sheet. A short pull snaps back. Scrolling a long meaning does not close it.

**T2. Press feedback and focus ring after a tap (F19).** S
Why: Done and Close take focus when a dialog opens, and some mobile browsers then draw a focus ring that was never asked for.
Done when: on both phones, opening the sheet and Recite by tap shows no ring. Opening them by keyboard (an external keyboard or desktop) still does.

**T3. Reduced motion at the OS level.** S
Why: the CSS rule and the JS path were checked, but the OS switch itself was never toggled.
Done when: with Reduce Motion on (iOS Settings, Android "Remove animations"), the sheet, Recite fade and press scale don't move, and Recite steps jump instantly.

## Small UI improvements (from review.md §3)

**T4. Say what the numbers in lists count (F8).** S
Why: "Hadaiq 2 · 182" doesn't say 182 is couplets, and newcomers read it as a page or a year.
Done when: rows read "… · 182 couplets" (or the number carries a hidden "couplets"). At 320px no row title is cut shorter than before.

**T5. Highlight the match in search results (F9).** M
Why: a reciter scanning 25 couplets for the one they remember has to re-read each.
Done when: the words that matched (including loose-spelling matches found through `norm()`) are marked with `<mark>` in Green Tint without breaking word buttons. The e2e search journey asserts a mark exists.

**T6. Tell link arrivals that dotted words open meanings (F10).** S
Why: the hint is on home only. Most readers arrive on a kalaam from a shared link and never see it.
Done when: the first kalaam page a device opens shows a one-line dismissible note above the first couplet. It never shows again once dismissed (stored in `localStorage`).

**T7. Recent searches (F17).** M
Why: reciters search the same few kalaam before each gathering.
Done when: the empty search page lists up to five recent queries kept on the device, each a link that runs the search, with a "Clear" control. Nothing leaves the device.

## Engineering

**T8. Run the e2e journeys in CI before deploy.** S
Why: CI builds and deploys without running `npm run test:e2e`, so a broken journey can ship.
Done when: `deploy.yml` has a test job (`npx playwright install --with-deps chromium`, then `npm run test:e2e`) and `deploy` needs it. A deliberately broken journey blocks a test branch.

**T9. Keep the two `norm()` copies identical automatically.** S
Why: `scripts/build_data.py` and `src/norm.js` must match or meanings and search fail silently.
Done when: a test runs both on a shared list of tricky spellings (qabr/kabr/qabar, ñ, ’) and fails on any difference.

## Content and research (owner's call, not UI)

**T10. Scholarly review of drafts.** L
Why: theme tags, inferred subjects (`genres.txt` lines marked `inferred`) and many word meanings are drafts. The UI says so and must until a scholar signs them off.
Done when: a reviewer has been through them, and the draft notes are removed only where the content was signed off.

**T11. Finish the reader interviews.** L
Why: one interview is done and four are still to do (`research.md` §6). H3 (reading at arm's length in dim light) and the occasion and audience choice rest on that single interview.
Done when: five interviews are logged and the assumptions table updated.

## Ideas noticed, not yet decided

- A picked couplet could offer "Copy link" beside Copy. Couplet links are how the site spreads, and today a reader has to arrive by one to get one. This needs the owner's decision before it becomes a ticket.

## From the navigation walkthrough (Phase 3 reopened, 14 Dec)

**T12. Couplet actions are hard to discover on a kalaam page.** S. *Done 14 Dec: the owner chose a small ⋯ next to each couplet number.*
Why: the walkthrough tester read the couplet number as a footnote and "would never have found" Fav and Copy behind it. Showing them only under the picked couplet was the owner's own choice in Phase 8.
Done when: the owner picks one of these: a small "more" icon next to the number, a one-time hint on the first kalaam, or showing the actions again.

**T13. Search shows couplets last, and one refrain floods the results.** M
Why: for "madina", about 1000px of theme and kalaam blocks come before the couplets, and 19 of the first 25 couplets come from one kalaam's refrain.
Done when: couplets come first, or a jump link reaches them; no more than 3 couplets per kalaam before a "more from this kalaam" link; with T5 highlighting.

**T14. Keep the poet filter in the URL.** S
Why: Back and shared links lose the filter.
Done when: `#subject-naat?poet=or`, or an equivalent, restores the filter and stays a valid, stable route.

**T15. Label the bare numbers (extends T4).** S. *Done 14 Dec (review.md C3); this also closes T4.*
Why: the tester couldn't tell what "22", "Hadaiq 1 · 17" and "Gham-e-Madina 151" count.
Done when: every count says its unit, visibly or as hidden text, with no title cut shorter at 320px.

## From the Library redesign and its review (14–15 Dec)

**T16. Sort broad themes by how strongly they match.** M
Why: "Generosity and mercy" matches 643 couplets and "Noor" 302, so the theme pages don't help anyone choose (Steve Jobs review, rounds 1–3). It didn't block shipping, because Occasions is now the way in for "something for tonight".
Done when: a theme page lists hand-tagged kalaam first, then kalaam ordered by their number of matched couplets. Or, for a theme that covers most of the book, the page says so and points to narrower themes.

**T17. Check the first-visit layout shift on Themes on a real phone.** S (check, not code)
Why: a script-driven first visit shifted the footer by CLS 0.067. It is most likely a web-font swap, and taps are excluded by `hadRecentInput` (review.md M2).
Done when: on a phone with an empty cache, opening Themes from the drawer shows no visible jump, or the cause is fixed (for example, preloading the Crimson Pro 700 face).

**T18. Watch the two Design Spells leads before more motion work.** S
Why: the motion references for menus and list-to-page came from 60fps write-ups. The Design Spells clips (Doji browsing, Transit menu) only have video (references.md, 15 Dec).
Done when: both are watched and anything worth taking is added to references.md, or they are dropped.

**T19. Sign in to the Details MCP.** S (owner)
Why: it was added on 15 Dec for web navigation and transition references, but needs the owner's OAuth sign-in.
Done when: `/mcp` → Details → Authenticate succeeds, and `/ask-ui-workflow` can search it.

**T20. Try the details form and the sheets on a real iPhone and a real Android phone.** S (check, not code)
Why: the on-screen keyboard over the first-open page, the "Who is reporting?" sheet and Add to collection was only checked in a desktop browser at phone size (Phase 6, 16 Dec).
Done when: on both phones the field being typed in stays in view, Skip in the top bar stays reachable with the keyboard up, autofill offers the name, phone and email, and no field zooms the page.

**T21. Decide "Next in this collection".** Done, 16 Dec: the owner said yes and it is built (ia.md §9.11).
Why: a reciter working through a programme at a mehfil has to go Back to the collection for each kalaam. A kalaam opened from a collection could offer Previous and Next in that collection (ia.md §9.9, item 2).
Done when: the owner says yes or no; if yes, a kalaam opened from a collection steps through it in the reader's order, and Back still returns to the collection.

**T22. Decide sharing a collection, the word *bayaz*, and wording for children.** S (owner)
Why: the three decisions left open in ia.md §9.9 (items 3 to 5).
Done when: each is decided and recorded there.

**T23. Editor's routine for the Readers tab.** S (owner)
Why: a reader who removes their details adds a DELETE REQUEST row; nothing deletes for them. A changed detail adds a row marked as replacing the earlier one.
Done when: the owner has deleted one test reader by hand, and the Sheet's sharing is Restricted.
