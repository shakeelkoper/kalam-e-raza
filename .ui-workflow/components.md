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


---

# Components for reader details, the Report gate and Collections (Phase 5 reopened, 16 Dec 2026)

Spec: `ia.md` §9. The rules (checks, storage, collection changes, which hint shows) are in `src/reader.js`, with no React. The components are at the end of `src/App.jsx`; their styles are the last block of `src/styles.css`. None of them is on a screen yet: Phase 6 wires the screens. Until then a production build leaves them out (checked: the built bundle has no "Unlock Collections" and no gallery).

**See them:** `npm run dev`, then `http://localhost:5173/#dev-components`. The bar at the bottom switches the fixture (Demo data, Worst case, Empty, One, 50 collections) and the reader (Known, Skipped, New); both ride in the query string (`?fx=worst&rd=skipped`), so a reload keeps them. The gallery keeps everything in memory and never reads or writes the real reader's storage.

## Inventory and states

| Component | What it is | States built | Keyboard |
| --- | --- | --- | --- |
| `navLinks` (tab bar and wide top bar) | The destinations. With `coll` it adds a fifth, Collections | Four tabs (today's app); five; Collections locked (a gold lock line on the icon's corner, ", locked" for screen readers) or open; current tab | Tab, Enter |
| `Field` | Label, input, and its error under it | Default, focus ring, invalid (rose border, reason tied with `aria-describedby`), with a note | Tab, type |
| `DetailsForm` | Name; then "Phone or email, one is enough" as one group | Empty, filled from stored details, each field's error, the group's error (both fields marked), primary and optional secondary button of equal size | Enter submits; on a failed check focus goes to the first field to fix; what was typed is kept |
| `Sheet` | Bottom sheet shell for a short task | Open; long content scrolls inside (88dvh at most) | Focus starts on Close, can't reach the page behind, returns to the opener; Esc and the dimmed page close it |
| `DetailsSheet` | The form in a sheet, naming why it asks | Before a report; to unlock Collections; to add a kalaam (then goes on to the add sheet) | As Sheet and DetailsForm |
| `Confirm` | A question with two answers | Remove details (names the collections that stay, first three then "and N more"); delete a collection | After Close, the first stop is the safe answer |
| `Shelf` | Kalaam listed as one collection on Green Tint under a gold thread | Locked with the reader's Fav kalaam (readable); locked example ("An example"); open, with a title field and "Create with these N kalaam"; more than five ("and N more") | Its form: Tab, Enter |
| `TitleForm` | A title and one button | New collection; rename (prefilled); wide (in the shelf); empty title ("Give it a title first.", focus stays) | Enter saves |
| `Tip` | A hint toward Collections | Shown; dismissed | Tab to its link, then Dismiss; after Dismiss focus goes to the page heading |
| `AddBtn` | Add to collection, on a kalaam | Locked (lock, named "…locked: needs your details"); Add; "In 1 collection" / "In N collections"; compact (icon alone) | Tab, Enter |
| `AddSheet` | Ticks for each collection, and a new one | No collections; some; 50 (scrolls); ticked and unticked; created inline | Space ticks; Enter in the title creates; each change is said inside the sheet |
| `CollRow` | A collection in the list | Title, count and first two kalaam; no kalaam ("0 kalaam"); a kalaam no longer in the data is dropped from count and list | Tab, Enter |
| `OrderList` | A collection's kalaam, numbered | View; edit (move up, move down, remove); first and last (one arrow off); removed (an Undo row in its place) | After a move focus stays with that kalaam; at an end it goes to the arrow that still works; Remove puts focus on Undo; Undo puts it back on Remove. Each change is announced |
| `ReportingAs` | Who a report is from, with Change | Short and long name and contact | Tab, Enter |
| Toast (`useToast`) | One line above the tab bar | Plain (3.5 s); with Undo (7 s); waits while hovered or focused | If the control that caused it is gone, Undo takes focus |
| Empty states | Collections with none; a collection with none | Both built | — |

## Worst-case fixture (break-ui)

| Field | Limit | Worst-case value | Why it is plausible |
| --- | --- | --- | --- |
| Reader name | 80 (`NAME_MAX`) | "Ameer-e-Ahle-Sunnat Hazrat Allama Maulana Abu Bilal Muhammad Ilyas Attar Qadri" | A full honorific name; hyphenated compounds |
| Reader name, short | 2 at least | "Jo" | Two letters is allowed |
| Email | 120 | `bartholomew.fitzgerald@northwind-industries-holdings.example.com` | One unbreakable string |
| Phone | 24 | "(082) 555-0142", "+91 98765 43210" | How people write numbers |
| Collection title | 60 (`TITLE_MAX`), cut by whole characters | A 60-character hyphenated title with no spaces; an Urdu-script title (right to left); an emoji-first title; "A"; two titled "Friday mehfil"; `<b>Milad</b> &amp; **Urs**` | Readers type what they like |
| Kalaam in a collection | none | The three longest real titles; an id that is no longer in the data; 0; 1; all 307 | Real content, and data that changes under a saved list |
| Collections | none | 0; 1; 50 | No limit by design ("as many as you like") |
| Fav kalaam on the shelf | none | 0, 1, 12, 40 | The shelf shows five and counts the rest |

## What broke, and the fix

Probed by script in every fixture, with the reader Known and Skipped, at 195px (a 390px phone at 200% zoom), 320, 390 and 1280px, with each sheet open; then looked at by eye at 320 and 390px, light and dark.

| # | Severity | Where | Worst-case value | What happened | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | Broken | Tab bar, five tabs | 320px wide | "Collections" (57px) was 1px wider than its tab; at 195px the page scrolled sideways | Tabs lose their side padding; under 360px the pill behind each icon narrows; each column is at least as wide as its label. Now 57 of 62px at 320px |
| 2 | Ugly | `OrderList` in edit mode | A three-line title on a phone | Three 44px controls beside the title left it about 110px; under the title they added a 44px row to every kalaam | On phones the controls share the line under the title with the poet's name; the couplet count is hidden while editing |
| 3 | Broken (keyboard) | Remove a kalaam | Any | Undo was in a toast at the end of the page, a long Tab away, and focus was lost with the removed button | "Removed … Undo" appears in the row's place and Undo takes focus |
| 4 | Ugly | Add sheet | Any | The tick list was indented by the meaning sheet's list rule | Reset inside the sheet |
| 5 | Fragile | Lock note | Any | An inline "unlock Collections" link was 20px tall | The note is plain text; the Unlock button beside it is the control |
| 6 | Fragile | Shelf title error | Empty title | Rose error text on Green Tint is 4.3:1 | On the shelf the words are in ink; the rose border still marks the field |
| 7 | Ugly | Undo row | Any | Its class name collided with the theme-group title and rendered in the large serif | Renamed |

All seven are fixed and re-checked.

**Decisions (owner, 16 Dec)**
- **200% zoom on a small phone (195px).** Five tabs need 230px. The page stays still and the tab bar itself slides 35px to reach Collections. **Accepted.**
- **Add to collection in the kalaam header at 320px.** Recite, A−, A+ and Fav fill the first row. **The button keeps its label and takes a second row on small phones**; the icon-only variant is built but not chosen.
- **Kalaam that leave the data.** A saved id that no longer exists is skipped silently (not raised with the owner; change if a reader is confused by it).

**What held up**
- The unbreakable email, the 80-character name and the 60-character hyphenated title wrap inside every component and sheet.
- The Urdu title reads right to left inside left-to-right rows; the emoji title is never cut in half (titles are cut by grapheme).
- `<b>` and `&amp;` show as typed.
- 50 collections scroll inside the Add sheet; the 307-kalaam collection numbers align (tabular figures).
- "0 kalaam" and "1 kalaam" read correctly, since kalaam is its own plural.

## Gate checks

| Item | Result | Evidence |
| --- | --- | --- |
| Tokens only | Pass | The new CSS block has no raw colour or timing. Two component tokens were added: `--tap` (44px, the icon-button and form-control height) and `--thread-band` (the gold line on the green band). Literal sizes left are icon sizes, hairlines and breakpoints, as elsewhere in the file |
| Contrast | Pass | Lock on Page 5.65:1, on Green Tint 5.10:1, on the band 3.93:1 (a line, needs 3:1), dark 7.0 to 8.8:1; error text on Page 4.75:1 (on Green Tint 4.29:1, so ink is used there); soft text on Green Tint 5.08:1; toast 16.7:1; placeholder 5.63:1. Lighthouse accessibility 100 on the gallery (worst case, reader Skipped, light) and with the Add sheet open (worst case, Known, dark) |
| break-ui has no open breakages | Pass | Seven found, seven fixed; the probe is clean at 320px and up; three decisions listed above |
| Keyboard alone | Pass | 23 scripted checks with no mouse: the form, tips, the locked button through unlock to the add sheet, ticks, create, move to both ends, remove, Undo, both confirmations, the toast's Undo and the title form. Every Tab stop showed a focus ring |
| Existing app unchanged | Pass | 49 e2e passed, 1 skipped; the tab bar still shows four tabs |

Not done here: real-phone checks (keyboard over the sheet on iPhone and Android), and motion for the unlock moment (Phase 7).
