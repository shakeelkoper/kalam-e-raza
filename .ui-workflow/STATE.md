# UI workflow state

Project: Kalam-e-Raza
Director: awwwards (chosen by the user at the Phase 1 gate, 13 Dec 2026). It must still honour PRODUCT.md: the words come first, and the site must stay light and fast on slow data. That means motion and WebGL only where they serve reading.
Current phase: 8 Review

| Phase | Gate | Approved on | Notes |
| --- | --- | --- | --- |
| 1 Setup | passed | 2026-12-13 | PRODUCT.md, DESIGN.md (North Star "The Well-Kept Diwan"), .impeccable/design.json, .ui-workflow/references.md (Quran.com, Rekhta). Director: awwwards |
| 2 UX research | passed | 2026-12-13 | .ui-workflow/research.md. Top jobs J1 Recite it right, J2 Understand, J3 Choose for the occasion. Interview 1 done (13 Dec): readability while reciting is the top priority, a text size control is requested (H7), and choice depends on the audience and what they know more than on the occasion. 4 interviews to go |
| 3 Information architecture | passed | 2026-12-13 | .ui-workflow/ia.md. Prototype built locally (not deployed): A−/A+ verse size remembered on the device, Poet pages (#poet-id), "For an occasion" row, labelled top bar (Search, Browse, Fav), themes shown once per kalaam, header trail. All 4 walkthrough tasks completed by the user. For Phase 4: orphaned wraps at larger sizes, and advisory off-scale values from the Impeccable detector |
| 4 Design foundation | passed | 2026-12-13 | .ui-workflow/design-plan.md approved: signature "Mehfil lamp" (Recite view), still page by design. Three-layer tokens in src/styles.css; contrast fixes (gold-ink #87601a, dark on-accent); text-wrap balance on each misra; longest content fits at ×1.5; DESIGN.md and .impeccable/design.json list every token; Impeccable detector 0 findings. Phase 5 builds Recite and the size control as components |
| 5 Components | passed | 2026-12-13 | .ui-workflow/components.md. Recite built (wake lock, keys, focus in and out, empty state); meaning sheet is modal with focus management; no inline styles; break-ui with ?data=worst found 6 breaks at 320 and 195px, all fixed; 202 focusable controls are native with visible rings; detector 0 findings |
| 6 Screens | passed | 2026-12-13 | All top jobs pass end to end at phone width. Offline after one visit (public/sw.js: hashed assets and fonts cache-first, page and data.json network-first with a 4 s fallback); a never-opened kalaam loaded with the network off (H6 validated in the lab). Error state with Try again, NotFound with ways on, offline banner, branded boot, theme-color and description, hover only on hover devices, no tap flash or zoom delay. No placeholders or invented numbers |
| 7 Motion | passed | 2026-12-13 | Motion spec in DESIGN.md (6 moving things, each with a purpose; size steps, page changes and closing kept still). Added the Recite fade-in and press scale. At 4× CPU: Recite steps worst frame 10ms, heart 15ms; one 45–55ms first frame when the sheet or Recite mounts (React render cost) is carried to Phase 8. Reduced motion: CSS kill rule confirmed and the JS path forced on (Recite steps instantly); the OS media query itself was not toggled. Timings all tokens |
| 8 Review | open | | |
| 9 Developer handoff | open | | |
