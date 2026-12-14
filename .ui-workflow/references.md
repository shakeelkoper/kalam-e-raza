# References

Checked 13 Dec 2026 at phone width (390px).

The Awwwards MCP shortlist found no reading or poetry sites. It returned an AI-font site, a law office and similar, and its browser probes failed because Playwright is not installed. These references come from reading products instead.

## 1. Quran.com (https://quran.com/1)

**Take:**
- **A view toggle.** "Verse by Verse" and "Reading" give one text two reading modes. That fits naat khwans (a whole kalaam to recite from) as well as learners (couplet by couplet with tools).
- **Word-by-word meaning** as a proven, expected pattern.
- **One action row per verse.** Each verse has its number, bookmark, copy and share in a single row.

**Avoid:**
- The promo banner, the sign-in button and the email-capture pop-up over the text.

## 2. Rekhta (https://www.rekhta.org/ghazals/hazaaron-khvaahishen-aisii-ki-har-khvaahish-pe-dam-nikle-mirza-ghalib-ghazals?lang=en)

This is the closest neighbour: Roman Urdu poetry with tap-for-meaning.

**Take:**
- **Lines justified to the column.** Each misra is spread across the full width, so both lines of a sher read as a pair.
- **A one-time hint.** "Click on any word to get its meaning" teaches the core interaction.
- **A bottom action bar** within thumb reach.

**Avoid:**
- Event banners, the "Get App" and "Donate" buttons crowding the header, and a menu of 5 sections above the text.

## Observed in Kalam-e-Raza (for later phases)

- **Orphaned words.** At 390px, misre wrap and often leave one word ("Tera") alone on a hanging-indented line. Phase 4 typography should fix this, for example with a smaller phone verse size, balanced wraps or a justified line.
- **Repeated tags.** Each couplet's footer repeats the same theme tag ("Generosity and mercy") on every sher, which adds noise.

---

# Motion references for finding a kalaam quickly (15 Dec 2026, /ask-ui-workflow)

Brief: motion for the mobile-first web Library flow (Sections drawer → section → list → kalaam), for the reader whose job is to find a kalaam quickly. Sources chosen: Details, 60fps, Design Spells, Spotted in Prod. All three below come from 60fps's written motion breakdowns (free tier, read in the browser). These are iOS recordings, so they set the intent; durations come from our own tokens (`--dur-state` 200ms, `--dur-sheet` 280ms), and nothing here licenses springy overshoot.

## 1. Circle: menu dropdown morph (https://60fps.design/shots/circle-menu-dropdown-morph-interaction)

Found via 60fps, Menu filter. A topic pill in the category bar grows into a floating menu card, and its items stagger in with a small fade and scale. Dismissing reverses the path.

**Take:**
- **The menu grows from the control that opened it.** Our Sections drawer should visibly come from the Sections button's side, and the current section's row should be the first thing the eye lands on.
- **Items arrive in a short stagger** after the container, not with it. The drawer's four section rows, then the theme groups, at the 30ms step the Library lists already use.

**Avoid:**
- A floating, centred card. A drawer at the edge keeps the page readable behind it.
- Spring overshoot. Ours is a reading app, so it settles with `--ease`.

## 2. Peaks: card scale morph (https://60fps.design/shots/peaks-card-scale-morph-interaction)

Found via 60fps, Shared Element filter. A full-screen detail view scales down into its grid card, while the surrounding cards and the bottom navigation fade and settle.

**Take:**
- **A shared element between a tile and its page.** Tapping a Subject or Occasion tile carries its title into the page heading, using the View Transitions API (`view-transition-name` on the tile title and the h1). It falls back to the current instant change where the API is missing.
- **Everything else only fades.** Only the one shared piece moves, so the reader's eye follows the thing they tapped.

**Avoid:**
- Animating graphs or several elements at once, and long morphs. Keep the whole change within `--dur-sheet`.

## 3. Plasma: card into bottom sheet (https://60fps.design/shots/plasma-duo-style-bottom-sheet-open-interaction)

Found via 60fps, Shared Element filter. An offer card expands into a full bottom sheet while the background dims.

**Take:**
- **Dim the page as the layer arrives**, timed with it. Our drawer and meaning-sheet scrims should fade in over the same duration as the layer slides, so the two read as one motion.

**Avoid:**
- Background blur. It is costly on slow phones, and PRODUCT.md asks for the site to stay light and fast.
- Forcing a dark sheet; the sheet follows the reader's theme.

## Leads not yet usable

- **Design Spells.** "Smooth transitions when browsing looks on Doji" (https://designspells.com/spells/smooth-transitions-when-browsing-looks-on-doji) and "Profile menu open animation in Transit" (https://designspells.com/spells/profile-menu-open-animation-in-transit) fit list-to-detail and menu opening, but the pages only have a title and video. Watch them before taking anything.
- **Spotted in Prod.** The clips are untitled videos tagged by system area, with no text search an agent can use, so nothing usable came from it for this brief.
- **Details.** The MCP was added on 15 Dec (`claude mcp add details …`). Once the owner signs in (`/mcp` → Details → Authenticate), search it for web drawer and page-transition references in the next session.
