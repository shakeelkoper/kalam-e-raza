# Components and stress test: Kalam-e-Raza (Phase 5)

13 Dec 2026. Components live in `src/App.jsx` and use the tokens in `src/styles.css`.

## Component inventory and states

| Component | States built | Keyboard |
| --- | --- | --- |
| Top bar (brand, Search, Browse, Fav) | Default, hover wash, current page (`aria-current`), focus ring; wraps to two rows under 280px | Tab, Enter |
| Chip (subject, theme, occasion, filter) | Default, hover border, active press, on (filled), focus | Tab, Enter |
| Button (`.btn`, Fav, Copy, A−/A+, Recite, previous and next) | Default, hover border, active tint, disabled (40% opacity, no pointer), focus | Tab, Enter, Space |
| List row | Default, hover title colour, focus | Tab, Enter |
| Couplet (verse, tappable words, number, couplet-only tags) | Default, linked-couplet highlight, selected word, focus on each word | Tab to each word, Enter opens its meaning |
| Meaning sheet | Open, Rekhta-sourced note, draft note; long headwords wrap | Focus moves to Close on open and returns to the word; Esc closes |
| Verse size control | Four steps, ends disabled, kept on the device | Tab, Enter |
| **Recite** (signature) | Open, couplet lit, first (Previous disabled), last (Next disabled, "End of the kalaam"), screen kept awake, no wake lock (note shown), no couplets (message, Recite disabled) | Focus moves to Done; arrows, Page Up/Down, Space, Home and End step through couplets; Esc closes and returns focus to Recite |
| Kalaam page | Default, no couplets ("The couplets of this kalaam haven't been added yet.") | — |

## Worst-case fixture

Open the dev server with `?data=worst`, for example `http://localhost:5173/?data=worst#k-zz-1`. The fixture is added in `worstCase()` in `src/App.jsx` at the data boundary, and is skipped in production builds. It holds one collection and two kalaam:

| Field | Worst-case value | Why it is plausible |
| --- | --- | --- |
| Poet name | "Ameer-e-Ahle-Sunnat Hazrat Allama Maulana Abu Bilal Muhammad Ilyas Attar Qadri Razavi Ziyai" (91 characters) | The full honorific form of a poet already in the library |
| Collection name | "Kalaam-e-Ameer-e-Ahle-Sunnat-o-Jamaat" (one hyphenated word) | Collection names are hyphenated compounds |
| Title | A Shajrah title of 102 characters | The longest real title is 57 characters (1-57); a Shajrah with both invocations runs longer |
| Verse word | "Shabbar-Faatima-Haidar-o-Hasnain-e-Kareemain" | Extends the longest real word, "Shabbar-Faatima-Haidar" (ia-47) |
| Verse line | 1-42's line (74 characters, the longest real one) plus that word | |
| Subjects and themes | All 6 subjects and 8 themes on one kalaam | The data allows any number |
| Couplets | 1 ("1 couplet") and 0 | Singular and empty |
| Meaning | 4 long senses with an origin line | Rekhta entries run this long |

Checked at 390px, 320px and 195px (a 390px phone at 200% zoom), in light and dark, plus desktop at 1280px.

## Part 1: what broke, now fixed

| # | Severity | Field | Worst-case value | What happened | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | Broken | Couplets | 0 couplets | The kalaam page showed "0 couplets" and then nothing; Recite would open on nothing | Empty message on the page; Recite disabled with no couplets, and its own empty message if opened (`App.jsx`, Poem and Recite) |
| 2 | Ugly | Kalaam header controls | Recite + A− + A+ + Fav at 320px | "‹ Back" squeezed onto two lines | `.back` no-wrap; `.phbar` and `.acts` wrap, so the controls take their own row (`styles.css`, "break-ui fixes") |
| 3 | Ugly | Brand | "Kalam-e-Raza" at 320px | Wrapped onto two lines beside the three labelled buttons | Brand stays on one line with an ellipsis; nav buttons narrow below 360px |
| 4 | Broken | Brand | 195px (200% zoom) | Collapsed to "K…" | Under 280px the top bar wraps: brand on its own row, Search, Browse and Fav below |
| 5 | Fragile | Meaning headword | "Shabbar-Faatima-Haidar-o-Hasnain-e-Kareemain" at 32px | Could run past the sheet's edge | `overflow-wrap: anywhere` on the headword |
| 6 | Fragile | Meaning sheet | Opened by keyboard | Focus stayed on the page behind the sheet, so keyboard and screen-reader users were not taken into it | Focus moves to Close on open and returns to the word on close; `aria-modal="true"` |

## Part 2: decisions for you

- **Chip rows scroll sideways instead of wrapping.** With all 6 subjects and 8 themes, most chips sit off-screen behind a sideways scroll, and the cut-off chip at the edge is the only cue. Recommendation: keep it on the kalaam page, where the verse should start high on the screen. Revisit only if readers don't find the themes.
- **Very long trails wrap to 4 to 6 lines at 195px.** Recommendation: keep them, because the poet's full name is honorific and should not be cut. The trail still sits above the title.

## Part 3: what held up

- **No horizontal page overflow** at 390, 320 and 195px on Home, Search, Browse, Poet, Kalaam, the meaning sheet and Recite.
- The longest line and the longest word wrap inside the column at every size step, thanks to the balanced misra breaks from Phase 4.
- **Plurals are correct.** "1 couplet" and "0 couplets" are both right, and the Recite counter reads "1 / 1" and "0 / 0".
- **Long names wrap rather than truncate.** Poet names, collection names and titles keep their full text, as titles should.
- **Every interactive element is a real button or link.** All 202 on the kalaam page are, and every one shows the 3px gold focus ring.
- **Dark theme.** The worst-case data reads correctly, with the Phase 4 contrast fixes in place.
