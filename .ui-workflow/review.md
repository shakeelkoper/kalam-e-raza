# Review: Kalam-e-Raza (Phase 8)

13 Dec 2026. Production build (`npm run build`, `vite preview`) checked in Chrome at 390px (2x, touch) and 1280px, light and dark. Screenshots of the build as it was before fixes are in `.impeccable/review/`.

Severity uses Nielsen's 0–4 scale: 4 catastrophe, 3 major, 2 minor, 1 cosmetic. The gate needs no 3 or 4 open and no serious or critical accessibility issue.

## 1. Measure

| Check | Result |
| --- | --- |
| Lighthouse a11y (kalaam page; sheet open, dark; Recite open, dark) | 100, 98 (heading order in the sheet), 100. After fixes: 100 with the sheet open |
| Keyboard | Focus left the meaning sheet and Recite on Shift+Tab (see A1). Enter on a word opens its meaning; Esc closes and returns focus to the word |
| Cold load, Slow 4G, 4x CPU | First paint 1.26s, first couplet 1.91s, CLS 0.00 on the kalaam page, 0.0015 on home (font swap) |
| Interaction at 4x CPU | Sheet opens in 10–15ms, Recite in 19–25ms, size step 20–23ms. The 45–55ms first frame carried from Phase 7 did not reproduce once the page was warm |
| Interruption (interrupt-ui) | Esc mid-rise, scrim tap mid-rise, heart x5 in 200ms, five quick Nexts then two Previous, Esc mid-fade: all end in the state of the last action. Nothing broke |
| Routes (click-path) | 17 routes including unknown ids: no console errors; unknown kalaam, theme and poet show Not found with ways on |
| Impeccable detector | Before: 0 failures; advisory stragglers on phone; 35 footer line-length warnings on desktop (one issue repeated on every route). After: 0 on 7 routes x 2 widths |

## 2. Findings and fixes

| # | Issue | Sev. | Found by | Fix | Re-checked |
| --- | --- | --- | --- | --- | --- |
| A1 | Shift+Tab from the meaning sheet or Recite moved focus to the page hidden behind it, though both say `aria-modal` (WCAG 2.4.3) | 3, serious a11y | Keyboard test | `useModal()`: everything outside the open layer is `inert`; inert is lifted before focus returns; nested layers restore in order (`App.jsx`) | Shift+Tab stays in the sheet; `main` inert while open; nothing inert after close |
| A2 | Sheet headword was an h3 after the page h1 (heading order) | 2 | Lighthouse | h2 | Lighthouse a11y 100 |
| A3 | Search page had no heading; search input had no name | 2 | Route sweep, Chrome issues | Visually hidden h1 "Search"; `role="search"`, `name="q"`, `type="search"` | Snapshot |
| C1 | Tapping a word in Recite opens the dictionary when the reciter meant "next" | 3 | Critique A F1, finish #3 | Decided 13 Dec: a tap on any couplet lights it (the light keeps the reciter's place); a tap on the lit couplet moves on; only the lit couplet's words open meanings | Tap dim → it lights; tap lit → next; lit word → sheet, light stays; dim couplets have no word buttons |
| C2 | Theme pages, theme chips and couplet tags showed draft tags with no draft note (content rule) | 3 | Critique A F2 | Draft notes on the kalaam page (when it has themes) and every theme page | Screenshot |
| C3 | Search field was a white slab in dark mode | 3 | Critique A F3 | `--surface`/`--text`; a hairline on the band in dark | Screenshot |
| C4 | Linked couplet's highlight invisible in dark, and a gradient (DESIGN.md forbids) | 3 | My desktop check, Critique A F4, finish #5 | Tint ground and one gold thread, the Recite language; narrower bleed | Screenshot, dark |
| C5 | Dark Recite lamp weak: dim couplets at 8.2:1, only 1.9:1 below the lit one | 3 | Critique A F4, finish #2 | `--text-dim` #76887f in dark (4.9:1 on night; lit ink 3.2:1 above it); one thread, not two | Screenshot; computed colour |
| C6 | Recite A+ did nothing for its first two presses (size was max(1.3, reader size)) | 3 | My measurement | Recite size is x1.3 of the reader's size, x1.5 at 900px and up | 26.4 → 30.4 → 34.3 → 39.5px |
| C7 | Recite always opened at couplet 1 | 2 | Critique A F5 | Opens at the couplet across the middle of the screen, or the linked one | Opened at 6 / 25 |
| C8 | Recite didn't say which kalaam | 2 | Critique A F6 | Title in the Recite bar | Screenshot |
| C9 | Misra boundaries lost when lines wrap on a phone | 3 | Critique A F7, finish #1 | .45em between misras (.6em in Recite); wrapped halves stay at 1.75 | Screenshot |
| C10 | Couplet footer wrapped unpredictably; Fav and Copy moved | 2 | finish #6 | Tags on their own row; number, Fav, Copy on a fixed row | Screenshot |
| C11 | ﷺ drawn as a smudge by a system fallback | 2 | finish #7 | One-glyph Amiri subset (`text=ﷺ`) as fallback in every stack | Screenshot; font loaded |
| C12 | Next/previous kalaam titles cut mid-word; arrows were text glyphs | 2 | finish #8 | Labelled "Next"/"Previous", whole title clamped to 3 lines; one SVG chevron everywhere | Screenshot |
| C13 | "Back" on a kalaam opened from a shared link left the site | 2 | Click-path review | The entry page is marked in `history.state`; Back there goes to the poet page | Entry → poet page; in-app Back still goes back |
| C14 | Grab handle promised a drag that did nothing | 2 | My critique | Swipe down to close: follows the finger, closes past 80px or on a flick, settles back otherwise | Synthesized touch: 50px settles, long pull and flick close, cancel settles |
| C15 | Gold thread snapped on at full strength while the ground faded; lit couplet grew 2px | 2 | Motion reviewer lead, confirmed in frames | Transparent border always present; border colour transitions | Frames: alpha 0 → .07 → .13 → .19; height constant |
| C16 | Press scale still applied under reduced motion | 1 | Motion reviewer lead (code) | Press scale and chip nudge only under `no-preference` | Live stylesheet: the only `:active` transforms sit inside `(prefers-reduced-motion: no-preference)` |
| C17 | Theme tags 28px tall, 6px from the heart | 2 | Critique A F11 | 40px hit area on a small pill | Computed |
| C18 | Copy failed silently; "Copied" not announced | 2 | Critique A F12 | Failure note; live region | Clipboard forced to reject: "Couldn't copy: select the text instead" |
| C19 | Sheet "Find in all kalaam" right-aligned (a break-ui rule leaked) | 1 | Screenshot | Left-aligned in the sheet | Screenshot |
| C20 | Daily card: double rule; bordered card | 1 | Screenshot, Critique A F14 | No inner rule, no border: a tint ground | Screenshot |
| C21 | Search page box kept the hero's drop shadow | 1 | Screenshot, finish #5 | Hairline only | Screenshot |
| C22 | Footer lines ~110 characters on desktop; stragglers | 1 | Detector | `max-width:65ch`; `text-wrap:pretty` on p and li | Detector 0 |
| C23 | Desktop binding and Recite bar not aligned to the column | 1 | Critique A F18, finish | Aligned to the column's content edge | Bar and verse both at x=292 |
| C24 | Count label inside a heading set in the heading font; chip scrollbars unstyled; splash in Georgia; no robots.txt | 1 | Screenshot, detector, Lighthouse | Fixed | Lighthouse SEO 100 |
| D1 | Subject chip and Recite are two solid green blocks (One Binding Rule) | 2 | Critique A F13, finish #4 | Decided: subject chips outlined, first in the one chip row | Screenshot |
| D2 | Home hero: a 70-word paragraph before anything to do; footer credits fill 1.5 screens under every page | 2 | Critique A F15, F16, finish | Decided: hero is one line ("Read 307 kalaam by Ala Hazrat and 6 poets of his tradition. Tap an underlined word for its meaning."); credits stay in the footer inside "Sources and credits"; the draft line stays visible | Search box now at y≈330 on a 390px phone |
| D3 | Tagline cut to "Roma…" on every phone | 2 | My screenshot, finish #8 | Decided: wraps to two lines on phones; bar 71px, scroll offsets raised to 88px | Linked couplet lands clear of the bar |
| C25 | Tags with an unknown or renamed theme id rendered as empty pills (worst-case data) | 1 | break-ui re-run at 320px | Filtered out | 0 empty pills; no overflow at 320px |

## 3. Left open (severity 2 or less), for Phase 9 tickets

- F8: bare numbers in lists ("Hadaiq 2 · 182") don't say they are couplet counts.
- F9: no match highlighting in search results.
- F10: readers arriving by a link are never told that dotted words open meanings.
- F17: no recent searches.
- F19: Done/Close take focus when a dialog opens; on a real phone check whether a focus ring shows after a tap.
- Swipe-to-close and press feedback were tested with synthesized touch only; they need a real finger on a real phone.
- The OS reduced-motion setting itself was not toggled (Chrome DevTools here can't emulate it); the CSS rule and the JS path were checked.

## 4. Verdict

**First run: Steve Jobs review "don't ship yet" (7/10); jury estimate about 7.5 (critic 6.4).** Fixes from that run:

| # | Issue | Sev. | Found by | Fix | Re-checked |
| --- | --- | --- | --- | --- | --- |
| V1 | `claude:search` meta described Hadaiq-e-Bakhshish only | 2 | Steve Jobs review | Corrected to all seven poets (kept, as a tool may read it) | index.html |
| V2 | Shared links had no preview; no favicon; description 222 characters | 3 | Steve Jobs review, jury | `icon.svg`, Open Graph and Twitter tags, `og.png` 1200x630 (wordmark on Gumbad Green, upright type), description 159 characters | Lighthouse SEO 100 |
| V3 | Kalaam rows, chips and tags were buttons: no "Copy link" or new tab; every tab titled "Kalam-e-Raza" | 3 | Steve Jobs review, jury | 31 navigation buttons are now `<a href="#…">`; `document.title` per route | Row → `#poet-hb`, title "Hadaiq-e-Bakhshish · Kalam-e-Raza" |
| V4 | A mistyped hash silently showed home | 2 | Steve Jobs review, jury | "Page not found" with ways on | `#nonsense` → Page not found |
| V5 | A wrapped misra still read as two lines of verse | 3 | Steve Jobs review (third reviewer to raise it) | Leading 1.6 inside a misra, .8em between misras (1em in Recite); DESIGN.md updated | Screenshot of couplet 4 |
| V6 | A−/A+ accessible name didn't contain the visible text (axe serious); no skip link; filter chips had no pressed state; no `<main>`/`<h1>` before JS | 3 (axe serious) | Jury (axe) | Visible text + hidden words; skip link; `aria-pressed`; static `<main><h1>` splash | Names "A− smaller verse text"; Tab → skip link → Enter → focus in main; Lighthouse a11y 100 |

Not taken: the critic's multi-column desktop layout, flooding hovers and view transitions (they conflict with the brief). Cut-list items (Fav and Copy under every couplet; ~40 theme chips on Search) are put to the user.

**Re-review: Steve Jobs review "ship" (9/10).** All seven items confirmed in a fresh tab at 390px and 1280px, light and dark. Six of seven diagnostic rows pass; the open one ("was anything cut?") is the two cut-list decisions below. Its nice-to-haves were taken: a 180px PNG `apple-touch-icon` (full-bleed; iOS rounds it) and "Not found · Kalam-e-Raza" as the title of unknown pages.

**Must do at commit:** the new `public/icon.svg`, `public/og.png`, `public/apple-touch-icon.png` and `public/robots.txt` are untracked. CI builds from git, so they must be committed with the code or the favicon and link preview 404.

## 5. Gate

| Item | Status | Evidence |
| --- | --- | --- |
| Zero serious or critical accessibility issues | Pass | Focus escape (A1) and the axe serious label mismatch (V6) fixed; Lighthouse a11y 100 with the sheet open and on the kalaam page; skip link, keyboard paths checked |
| No usability issue rated 3 or 4 open | Pass | Every 3 in sections 2 and 4 is fixed; what is left (section 3 and the cut list) is 2 or lower |
| Steve Jobs verdict is "ship" | Pass | Re-review: ship, 9/10 |
| Every fix re-checked | Pass | Each row's last column; C16 and C18 re-checked in the running app; swipe-to-close re-checked with synthesized touch only (a real phone is still owed) |

Cut list, decided 14 Dec: both cuts are to be built in Phase 9: show Fav and Copy only on the tapped or linked couplet, and trim the ~40 theme chips on Search (keep the poet filter). Gate approved 14 Dec.
