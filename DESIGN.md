---
name: Kalam-e-Raza
description: The na'at of Ala Hazrat and the poets who followed him, in Roman Urdu
colors:
  page: "#ffffff"
  ink: "#16201c"
  ink-soft: "#5b6b64"
  gumbad-green: "#0e5a3a"
  zari-gold: "#a87a1d"
  zari-gold-ink: "#87601a"
  night: "#0f1513"
  hairline: "#e3e9e5"
  green-tint: "#eef5f1"
  band-ink: "#f4faf6"
  heart: "#d92d4a"
typography:
  display:
    fontFamily: "Crimson Pro, serif"
    fontSize: "clamp(32px, 8vw, 48px)"
    fontWeight: 700
    lineHeight: 1.05
  headline:
    fontFamily: "Crimson Pro, serif"
    fontSize: "clamp(28px, 7vw, 40px)"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "Crimson Pro, serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.2
  verse:
    fontFamily: "Crimson Pro, serif"
    fontSize: "clamp(19px, 5.2vw, 23px)"
    fontWeight: 400
    lineHeight: 1.75
  list-title:
    fontFamily: "Crimson Pro, serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  nav-label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  meta:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  ui:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.3
  lead:
    fontFamily: "Source Sans 3, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  brand:
    fontFamily: "Crimson Pro, serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1
  headword:
    fontFamily: "Crimson Pro, serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.1
rounded:
  word: "4px"
  control: "8px"
  card: "12px"
  sheet: "18px"
  pill: "999px"
spacing:
  s1: "4px"
  s2: "8px"
  s3: "12px"
  s4: "16px"
  s5: "20px"
  s6: "24px"
  s7: "28px"
  s8: "40px"
  column: "720px"
components:
  top-bar:
    backgroundColor: "{colors.gumbad-green}"
    textColor: "{colors.band-ink}"
    height: "56px"
  chip:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
    height: "40px"
  chip-on:
    backgroundColor: "{colors.gumbad-green}"
    textColor: "{colors.page}"
  button:
    backgroundColor: "{colors.page}"
    textColor: "{colors.gumbad-green}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
    height: "40px"
  search-box:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    height: "50px"
  verse-word-active:
    backgroundColor: "{colors.gumbad-green}"
    textColor: "{colors.page}"
    rounded: "{rounded.word}"
  draft-note:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.control}"
    padding: "8px 12px"
---

# Design System: Kalam-e-Raza

## Overview

**Creative North Star: "The Well-Kept Diwan"**

Kalam-e-Raza should feel like a cherished, well-bound book of poetry, kept with care and opened often. The verse is the only hero. It sits in a single generous column, set large in italic serif, one couplet at a time, with quiet margins around it. The green binding (the top bar and hero band) frames the book. Thin gold appears where a reader's attention is invited, such as the "Sher of the day" label and focus rings, and nowhere else.

The diwan is a reading object, not an app. Interface parts (chips, tabs, buttons, the meaning sheet) are plain, small and soft-edged, and they step back from the text. Help is close at hand but never covers the verse: a word's meaning rises in a bottom sheet, and subjects and themes sit as small labels below.

The site never looks like generic app or SaaS UI (cards, gradients, badges, dashboards), busy Islamic clip-art (mosque silhouettes, heavy arabesque borders, glitter, stock patterns), lyrics-site clutter (ads, pop-ups, sidebars, walls of related links) or stark tech minimalism (cold black and white, monospace, hairline-thin type).

**Signature: "Mehfil lamp".** When a reciter taps Recite, the diwan becomes a lamp-lit lectern. The verse is set at lectern size, the current couplet is lit on Green Tint and marked by one gold thread, and the others are dimmed but readable (at least 3:1). The screen is kept awake, and a tap moves to the next couplet. The motion verb is "settle like a page": short and soft, and nothing bounces. The page is still while the reader is idle; this is a deliberate choice for a reading site used in a gathering. The full concept and the alternatives are in `.ui-workflow/design-plan.md`.

**Key Characteristics:**
- One reading column, at most 720px wide, mobile first
- Verse set in Crimson Pro italic at 19 to 24px with a 1.75 line height
- A Gumbad Green binding with a white page; Zari Gold used sparingly
- Flat surfaces with hairline rules, separated by tone rather than shadow
- Light and dark themes from the same tokens, using `light-dark()`

## Colors

Two signature colours on a white page: Gumbad Green carries identity and action, and Zari Gold marks attention. Every colour has a light and a dark value in `src/styles.css`. The frontmatter lists the light values.

### Primary
- **Gumbad Green** (#0e5a3a, dark theme #3fa274): the binding (top bar and hero band, dark theme #0b2e21), links, active chips and tabs, a selected word, and button text.

### Secondary
- **Zari Gold, thread** (#a87a1d, dark theme #d7ad55): focus rings (3px) and the Recite thread. These are lines only; as non-text they need 3:1, and measure 3.8:1 in light and 8.8:1 in dark.
- **Zari Gold, ink** (#87601a, dark theme #d7ad55): small gold words, such as the "Sher of the day" label. It measures 5.1:1 on Green Tint; the lighter thread gold failed at 3.5:1. Gold is never a fill or a background.

### Neutral
- **Page** (#ffffff, dark theme #0f1513): the reading surface.
- **Ink** (#16201c, dark theme #e8efe9): verse and body text.
- **Ink Soft** (#5b6b64, dark theme #9fb1a8): meta lines, counts, labels and couplet numbers.
- **Hairline** (#e3e9e5, dark theme #22302a): rules between rows and couplets, and chip and button borders.
- **Green Tint** (#eef5f1, dark theme #15221c): chip fill, the daily card, draft notes and a linked couplet's highlight.
- **Band Ink** (#f4faf6): text on the green binding.
- **On Green** (#ffffff, dark theme #0f1513): text on any green fill (active chip, subject chip, selected word). Dark text in the dark theme measures 5.8:1; white failed at 3.2:1.
- **Heart** (#d92d4a, dark theme #ff6b7d): the Fav heart only.

### Named Rules
**The Gold Thread Rule.** Gold appears in lines and small words, never as an area. If gold fills a shape, it is wrong.

**The One Binding Rule.** Solid green fills belong to the binding (top bar and hero band) and to the single active state of a control. Never use more than one solid green block per view beyond those.

## Typography

**Verse and Display Font:** Crimson Pro (serif). A bookish old-style face whose italic carries the poetry.
**Interface Font:** Source Sans 3 (system-ui fallback). A plain humanist sans for everything that is not verse or a heading.
**Hindi Labels:** Noto Sans Devanagari, used for the Hindi names of subjects and themes.

### Hierarchy
- **Display** (700, clamp(32px, 8vw, 48px), line height 1.05, balanced wrap): the home hero headline only.
- **Headline** (700, clamp(28px, 7vw, 40px), line height 1.1): kalaam, subject and theme page titles.
- **Title** (700, 22px, line height 1.2; 19px on search results): section headings.
- **Verse** (italic 400, clamp(19px, 5.2vw, 23px), 24px at 900px and up, line height 1.75): couplets. Each line hangs with a 1.1em negative indent, so wrapped lines indent under the first, and is set with `text-wrap: balance`, so a long misra breaks into two even halves instead of leaving one word alone. Reader steps multiply this size (see Verse Size Control).
- **List Title** (500, 19px, line height 1.3): kalaam names in lists.
- **Body** (400, 16px, line height 1.55): interface text and descriptions.
- **Label** (400, 13px, Ink Soft): meta lines, counts, tags and draft notes.
- **Nav Label** (600, 12px): the words under the top-bar icons.
- **Meta** (400, 14px): meta lines, the header trail and button text. **UI** (400, 15px): chip text and the meaning's origin line. **Lead** (400, 17px): meanings in the sheet. **Brand** (Crimson Pro 700, 21px): the name in the top bar. **Headword** (Crimson Pro 700, 32px): the word in the meaning sheet.

### Motion

The motion verb is "settle like a page": short and soft, and nothing bounces. Timings come from tokens: press 120ms (`--dur-press`), state changes 200ms (`--dur-state`), and sheet and Recite steps 280ms (`--dur-sheet`), all with one ease, `cubic-bezier(.2, .7, .2, 1)` (`--ease`). Only opacity, transform and colour move. Under `prefers-reduced-motion` every animation and transition is switched off, and Recite scrolls to the next couplet instantly instead of smoothly.

| What moves | How | Timing | Why |
| --- | --- | --- | --- |
| Meaning sheet | Rises from the bottom (transform) over a fading scrim | 280ms; scrim 200ms | Shows the meaning comes from the word below and keeps the verse in place behind it |
| Recite opening | Fades in (opacity) | 200ms | Marks the change into reciting without a hard cut |
| Recite step | The lit couplet's ground and ink cross-fade; the list scrolls to centre it | 280ms; scroll is the browser's smooth scroll | Keeps the reciter's place: the eye follows the light, not a jump |
| Fav heart | Scales to 1.35 and back once when turned on | 280ms | Confirms the save; the only playful moment, and it happens only on a deliberate tap |
| Buttons and top-bar buttons | Scale to 0.97 while pressed | 120ms | Touch has no hover, so a press needs its own feedback |
| Chips, tabs, rows, links | Colour or border change on hover or selection | 200ms | Shows what will respond, without movement |

**Deliberately still:** the size steps (animating font size would move the layout under the reader), page changes, and closing the sheet or Recite (leaving should be immediate). The page does nothing while the reader is idle.

## Layout

- **Column:** a single centred column, at most 720px wide, with side padding of max(4vw, 16px). The top bar uses max(4vw, 12px).
- **Top bar:** sticky, at least 56px tall. `scroll-padding-top` and `scroll-margin-top` are 72px so linked couplets land clear of it.
- **Rhythm:** a spacing scale of 4, 8, 12, 16, 20, 24, 28 and 40px (`--s1` to `--s8`). A few established gaps (14px in rows and chips, 22px above couplets) are kept as they are. Sections open with 28px above their heading, and couplets have 22px above and 14px below.
- **Breakpoint:** one breakpoint at 900px, where the hero gets more padding and the verse grows to 24px. Everything else is fluid.
- **Horizontal scrolling:** chip rows and tab rows scroll sideways on narrow screens instead of wrapping. Search results switch to wrapping.

## Elevation & Depth

Flat by default. Surfaces separate by tone (Green Tint on Page) and by hairline rules, not by shadow. Only two things lift: the search box, with a hard 2px drop on the green hero, and the meaning sheet, which floats above the page.

**Shadow Vocabulary**
- `0 2px 0 rgba(0,0,0,.15)`: the search box on the hero band.
- `0 -8px 30px rgba(0,0,0,.18)`: the bottom sheet for meanings, over a scrim of `rgba(0,0,0,.35)`.

## Shapes

One rule: the radius grows with the surface. It is 4px on a word, 8px on controls and notes (buttons, nav buttons, draft notes, a linked couplet), 12px on the search box and cards, and 18px on the top corners of the sheet. Chips, tags, icon buttons and the sheet's grab handle are full pills.

## Components

**Top Bar (the binding).** The book's spine. It is Gumbad Green with Band Ink, holding the brand in Crimson Pro 700 at 21px with a small Source Sans tagline, and three 44px icon buttons: Fav, Subjects and themes, and Search. The current page's icon gets a 14% white wash.

**Search Box.** A white field on the green hero, 50px tall, with a 12px radius and a 16px input (so iOS does not zoom). On the search page it sits on the page with a hairline border instead.

**Chips.** Pills on Green Tint with a hairline border, at least 40px tall, with 15px text and an optional soft count in 600 weight. When active (`.on`) a chip fills Gumbad Green with white text. Subject chips on a kalaam page are always filled green. They scroll horizontally.

**Tabs.** Text tabs at least 44px tall in Ink Soft 600. The active tab turns Gumbad Green with a 3px underline.

**List Row.** A full-width button with a hairline bottom rule, at least 52px tall. It holds an optional right-aligned number, the title in List Title type with an optional label line, and a soft count on the right. Fav rows add a 40px heart button.

**Couplet (signature component).** The verse in Verse type. Every word that has a meaning is a button with a dotted Gumbad Green underline at 45% opacity, offset 5px. A selected word fills Gumbad Green with white text. Below the verse sits a footer: the couplet number, theme tags (12.5px pills on Green Tint), and the Fav and Copy buttons. A couplet opened from a link gets a Green Tint gradient wash.

**Meaning Sheet.** A bottom sheet with 18px top corners, at most 75vh tall, rising in 0.22s with a grab handle. It shows the headword in Crimson Pro 700 at 32px, the origin in Ink Soft, and the meanings as a 17px list. A "Find in all kalaam" action sits below, then a draft or Rekhta source note.

**Buttons.** A secondary style only: Page fill, hairline border, 10px radius, Gumbad Green 600 text at 14px, and at least 40px tall. Fav buttons turn Heart-coloured when on, and the heart pops (scale 1.35 over 0.28s).

**Verse Size Control.** Two buttons, A− and A+, in the kalaam header next to Fav. They step the verse type through ×1, ×1.15, ×1.3 and ×1.5 (`--vs` on `<html>`); interface type does not change. The choice is kept on the device (`kalam-e-raza.size.v1`) and applies to every kalaam. A button is disabled at the end of the range.

**Recite (signature, planned for Phases 5 to 7).** A full-screen reading mode opened from the kalaam header. Verse is set at ×1.3 or the reader's size, whichever is larger. The current couplet sits on Green Tint with a gold thread; the others are dimmed to no less than 3:1. Tapping the lower half moves to the next couplet and the upper half to the previous one; on desktop, arrow keys and Space do the same. The Screen Wake Lock keeps the phone awake, with a one-line note where the browser lacks it. "Done" or Esc returns to the same couplet.

**Draft Note.** Label text on Green Tint with an 8px radius. It marks content still awaiting review.

**Focus.** Every interactive element shows a 3px Zari Gold outline offset by 2px on `:focus-visible`.

## Do's and Don'ts

### Do:
- **Do** keep every screen to one reading column of at most 720px.
- **Do** set verse only in Crimson Pro italic, with a line height of 1.75 and hanging-indented lines.
- **Do** keep tap targets at least 40px (chips and buttons), 44px for icon buttons and tabs, and 52px for list rows.
- **Do** define every colour with `light-dark()`, so both themes stay in step.
- **Do** label drafts with the Draft Note, and credit sources in the footer.
- **Do** respect `prefers-reduced-motion`: all animation and transitions turn off under it.

### Don't:
- **Don't** use cards, gradients, badges or dashboard patterns. That is generic app/SaaS UI.
- **Don't** add mosque silhouettes, arabesque borders, glitter or stock Islamic patterns.
- **Don't** add ads, pop-ups, sidebars or walls of related links.
- **Don't** go cold and stark: no monospace, no hairline-thin type, no pure black on white for verse.
- **Don't** fill any area with Zari Gold. It is a thread, not a cloth.
- **Don't** use italic for anything but verse.
- **Don't** lift surfaces with shadows beyond the two in the Shadow Vocabulary.
