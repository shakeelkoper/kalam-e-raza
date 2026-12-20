---
name: Kalam-e-Raza
description: The na'at of Ala Hazrat and the poets who followed him, in Roman Urdu
colors:
  page: "#ffffff"
  ink: "#16201c"
  ink-soft: "#5b6b64"
  ink-dim: "#5b6b64"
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
    lineHeight: 1.6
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
  honorific:
    fontFamily: "Amiri, serif"
    fontSize: "1em"
    fontWeight: 400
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

**Signature: "Mehfil lamp".** When a reciter taps Recite, the diwan becomes a lamp-lit lectern. The verse is set at lectern size, the current couplet is lit on Green Tint and marked by one gold thread, and the others are dimmed but readable (at least 3:1). The screen is kept awake. A tap on any couplet lights it, so the light keeps the reciter's place, and a tap on the lit couplet moves to the next. The motion verb is "settle like a page": short and soft, and nothing bounces. The page is still while the reader is idle; this is a deliberate choice for a reading site used in a gathering. The full concept and the alternatives are in `.ui-workflow/design-plan.md`.

**Key Characteristics:**
- One reading column, at most 720px wide, mobile first
- Verse set in Crimson Pro italic at 19 to 24px with a 1.6 line height inside a misra and a wider .8em pause between misras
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
- **Zari Gold on the band** (#d7ad55, `--thread-band`): a gold line on the green binding, such as the lock on the Collections link in the wide top bar. It measures 3.9:1 on Gumbad Green (a line needs 3:1) and 7.0:1 on the dark band.

### Neutral
- **Page** (#ffffff, dark theme #0f1513): the reading surface.
- **Ink** (#16201c, dark theme #e8efe9): verse and body text.
- **Ink Soft** (#5b6b64, dark theme #9fb1a8): meta lines, counts, labels and couplet numbers.
- **Ink Dim** (#5b6b64, dark theme #76887f; `--text-dim`): the unlit couplets in Recite. In dark it sits 4.9:1 on Night and 3.2:1 below the lit ink, so the lamp shows in a dim room.
- **Hairline** (#e3e9e5, dark theme #22302a): rules between rows and couplets, and chip and button borders.
- **Green Tint** (#eef5f1, dark theme #15221c): chip fill, the Sher of the day ground, draft notes, a linked couplet and the lit couplet in Recite.
- **Band Ink** (#f4faf6): text on the green binding.
- **On Green** (#ffffff, dark theme #0f1513): text on any green fill (active chip, subject chip, selected word). Dark text in the dark theme measures 5.8:1; white failed at 3.2:1.
- **Heart** (#d92d4a, dark theme #ff6b7d): the Fav heart, and the words and border of a form error and a destructive button (Remove, Delete). As text it measures 4.75:1 on Page; on Green Tint it is 4.29:1, so an error there is set in Ink and only the field's border is rose.

### Named Rules
**The Gold Thread Rule.** Gold appears in lines and small words, never as an area. If gold fills a shape, it is wrong.

**The One Binding Rule.** Solid green fills belong to the binding (top bar and hero band) and to the single active state of a control. Never use more than one solid green block per view beyond those.

## Typography

**Verse and Display Font:** Crimson Pro (serif). A bookish old-style face whose italic carries the poetry.
**Interface Font:** Source Sans 3 (system-ui fallback). A plain humanist sans for everything that is not verse or a heading.
**Hindi Labels:** Noto Sans Devanagari, used for the Hindi names of subjects and themes.
**Honorific glyph:** Amiri, loaded as a one-character subset (`text=ﷺ`) and placed last in every stack, so ﷺ is drawn properly; neither text face has it.

### Hierarchy
- **Display** (700, clamp(32px, 8vw, 48px), line height 1.05, balanced wrap): the home hero headline only.
- **Headline** (700, clamp(28px, 7vw, 40px), line height 1.1): kalaam, subject and theme page titles.
- **Title** (700, 22px, line height 1.2; 19px on search results): section headings.
- **Verse** (italic 400, clamp(19px, 5.2vw, 23px), 24px at 900px and up, line height 1.6, with .8em between the two misras; 1em in Recite): couplets. Each line hangs with a 1.1em negative indent, so wrapped lines indent under the first, and is set with `text-wrap: balance`, so a long misra breaks into two even halves instead of leaving one word alone. Reader steps multiply this size (see Verse Size Control).
- **List Title** (500, 19px, line height 1.3): kalaam names in lists.
- **Body** (400, 16px, line height 1.55): interface text and descriptions.
- **Label** (400, 13px, Ink Soft): meta lines, counts, tags and draft notes.
- **Nav Label** (600, 12px): the words under the top-bar icons.
- **Meta** (400, 14px): meta lines, the header trail and button text. **UI** (400, 15px): chip text and the meaning's origin line. **Lead** (400, 17px): meanings in the sheet. **Brand** (Crimson Pro 700, 21px): the name in the top bar. **Headword** (Crimson Pro 700, 32px): the word in the meaning sheet.

### Motion

The motion verb is "settle like a page": short and soft, and nothing bounces. Timings come from tokens: press 120ms (`--dur-press`), state changes 200ms (`--dur-state`), sheet and Recite steps 280ms (`--dur-sheet`), and list staggers in 30ms steps (`--stagger`, at most 3 steps), all with one ease, `cubic-bezier(.2, .7, .2, 1)` (`--ease`). Only opacity, transform and colour move. Under `prefers-reduced-motion` every animation and transition is switched off, and Recite scrolls to the next couplet instantly instead of smoothly.

| What moves | How | Timing | Why |
| --- | --- | --- | --- |
| Meaning sheet | Rises from the bottom (transform) over a fading scrim | 280ms; scrim 200ms | Shows the meaning comes from the word below and keeps the verse in place behind it |
| Recite opening | Fades in (opacity) | 200ms | Marks the change into reciting without a hard cut |
| Recite step | The lit couplet's ground, ink and gold thread cross-fade (the thread is always there, transparent, so the height never changes); the list scrolls to centre it | 280ms; scroll is the browser's smooth scroll | Keeps the reciter's place: the eye follows the light, not a jump |
| Fav heart | Scales to 1.35 and back once when turned on | 280ms | Confirms the save; the only playful moment, and it happens only on a deliberate tap |
| Buttons and top-bar buttons | Scale to 0.97 while pressed (chips nudge down 1px); only when reduced motion is off | 120ms | Touch has no hover, so a press needs its own feedback |
| Meaning sheet, swiped | Follows the finger; if let go short of closing, settles back from where it is | 280ms | The handle promises a drag, so it must answer one |
| Chips, tabs, rows, links | Colour or border change on hover or selection | 200ms | Shows what will respond, without movement |
| Tab bar on a kalaam page | Slides down out of view on scroll down, back up on scroll up | 280ms (`--dur-sheet`), `--ease` | Gives the verse the whole screen while reading, and is back the moment the reader reaches for it. Under reduced motion it hides and shows without moving |
| Library Sections drawer (phone) | Slides in from the right edge, the side its Sections button is on; the scrim fades over the same time; the section rows rise one after another; Back closes it | 280ms (`--dur-sheet`), `--ease`; rows 30ms apart, up to 90ms | Shows where the menu came from, and lands the eye on the current section first (reference: Circle, .ui-workflow/references.md 15 Dec) |
| Library section switch | The new section's items rise 8px and fade in one after another | 280ms; 30ms apart, up to 90ms | Marks that the list changed. It plays **only** when the reader switches section; Back and the Library tab show the list already settled, because a list the reader returns to should not replay |
| Theme group | Folds open and shut (row height), the arrow turns | 280ms | Shows which group is open without a jump |
| Library tile to its page | View Transition: the tile's title becomes the page heading (both boxes hug their text, so it scales), the old page goes at once, the new page fades in after 120ms while the bars hold still, so the title never crosses settled text | Title 280ms; old title 120ms; new page 120ms after a 120ms delay. Plain clicks only; a request older than 500ms is dropped; Back mid-morph skips it | Keeps the reader's eye on what they tapped (reference: Peaks). Skipped where the browser lacks View Transitions or under reduced motion; Back is immediate |
| List rows | Green Tint while pressed; colour only | 120ms | Feedback at a frequency too high for movement |
| Theme menu | Drops 4px and fades in from its button's corner (top right) | 200ms (`--dur-state`) | Ties the menu to the button that opened it. The theme itself changes at once: a cross-fade of every colour would read as a flicker |

**Deliberately still:** the size steps (animating font size would move the layout under the reader), page changes other than the Library tile morph, going Back, the theme filter's results (they change on every key), and closing the sheet, the drawer or Recite (leaving should be immediate). The page does nothing while the reader is idle.

## Layout

- **Column:** a single centred column, at most 720px wide, with side padding of max(4vw, 16px). The top bar uses max(4vw, 12px).
- **Top bar:** sticky, at least 56px tall. On phones the tagline wraps to two short lines on tab pages, so the bar is about 71px there; inner pages show Back alone, about 60px. `scroll-padding-top` and `scroll-margin-top` are 88px so linked couplets land clear of it. At wide sizes its contents line up with the page column.
- **Tab bar:** phones only, 64px plus the safe-area inset. The page keeps that much padding at the bottom so nothing hides under it.
- **Tap size:** icon buttons, tabs and form controls are 44px (`--tap`); text buttons and chips are at least 40px; list rows at least 52px.
- **Rhythm:** a spacing scale of 4, 8, 12, 16, 20, 24, 28 and 40px (`--s1` to `--s8`). A few established gaps (14px in rows and chips, 22px above couplets) are kept as they are. Sections open with 28px above their heading, and couplets have 22px above and 14px below.
- **Breakpoint:** one breakpoint at 900px, where the hero gets more padding and the verse grows to 24px. Everything else is fluid.
- **Horizontal scrolling:** chip rows and tab rows scroll sideways on narrow screens instead of wrapping. Search results switch to wrapping.

## Elevation & Depth

Flat by default. Surfaces separate by tone (Green Tint on Page) and by hairline rules, not by shadow. Only three things lift: the search box, with a hard 2px drop on the green hero, the meaning sheet, which floats above the page, and the theme menu, which opens over it.

**Shadow Vocabulary**
- `0 2px 0 rgba(0,0,0,.15)`: the search box on the hero band.
- `0 -8px 30px rgba(0,0,0,.18)`: the bottom sheet for meanings, over a scrim of `rgba(0,0,0,.35)`.
- `0 8px 24px rgba(0,0,0,.2)` (`--shadow-menu`): the theme menu, which drops from the top bar with no scrim.

## Shapes

One rule: the radius grows with the surface. It is 4px on a word, 8px on controls and notes (buttons, nav buttons, draft notes, a linked couplet), 12px on the search box and cards, and 18px on the top corners of the sheet. Chips, tags, icon buttons and the sheet's grab handle are full pills.

## Components

**Top Bar (the binding).** The book's spine: Gumbad Green with Band Ink. On tab pages (Home, Library, Search, Fav) it holds the brand in Crimson Pro 700 at 21px with a small Source Sans tagline. On inner pages on phones (a kalaam, poet, subject, theme or About) it holds only **Back** instead. On wide screens (900px and up) it always holds the brand plus the four destinations as labelled links: a 20px icon over a 12px Source Sans 600 label, at least 52px wide and 48px tall, the current one with a 14% white wash.

**Tab Bar (phones, under 900px).** Four labelled destinations at the thumb: Home, Library, Search and Fav. It is fixed to the bottom on Surface, under a hairline, 64px tall, with the iOS home-indicator inset added below. Each tab is a 20px icon over a 12px label. The current tab (`aria-current="page"`) turns Gumbad Green, with its icon on a Green Tint pill. Every page belongs to one tab: a kalaam belongs to the tab it was opened from, and to Library when opened from a link. On a kalaam page the bar slides away while the reader scrolls down and returns on scroll up, at the end of the page, or when focus enters it. It sits under the sheet and Recite, which make it inert.

**Back.** One control on every inner page, always labelled with where it goes. Within a visit it returns to the page the reader came from, at the same scroll position. On a page opened from a link it goes up to the parent instead: kalaam to poet, poet to Poets, subject to Subjects, theme to Occasions or Themes, About to Home. On phones it sits in the top bar in Band Ink; on wide screens it sits at the top of the page in Gumbad Green. A long label ends in an ellipsis.

**Library Sections.** The H1 is the section's name (Poets, Subjects, Occasions or Themes). Each section is its own route (`#poets`, `#subjects`, `#occasions`, `#themes`), so a section can be linked and Back returns to it. Sections switch from a menu, not a tab strip:
- **Phones:** a "Sections" button beside the H1 opens a right-side drawer over the scrim. Esc, Close, the scrim or Back closes it.
- **900px and up:** a sticky side menu, with the top bar and footer widened to the same column.
- **The menu:** sections in job order (Occasions, Subjects, Poets, Themes), each with its name and a count that names its unit; no icons. The Library opens on Occasions for a new reader. The current section is marked by Green Tint and a Gumbad Green name. Gold is not used here. On phones, the drawer lists the theme groups under Themes, and picking one opens Themes at that group. Wide screens don't repeat them, because the groups sit beside the menu on the Themes page.
- **Poets:** rows with a two-letter monogram on a Green Tint circle.
- **Subjects and occasions:** flat Green Tint tiles with no shadow. Each has its name in Crimson Pro 700 22px, its Devanagari name in Gold Ink, a three-line description and a Gumbad Green count. Subjects show two across on phones; occasions show one across, because their names are long. Wide screens show three across, and a lone last tile spans the space that's left. The Draft Note sits 24px below the tiles and starts "Draft:".
- **Themes:** a filter field (themes and occasions, with the group named on each result, and a link to Search when nothing matches), then groups that fold open. Each group header shows its name in Crimson Pro, a count and a chevron. Open rows are indented behind a 1px rule. Counts read "N kalaam · M couplets".

**Theme Menu.** A button at the right end of the top bar on every page (after the tab links on wide screens), its icon showing the current choice: a half-filled circle for Auto, a sun for Light, a moon for Dark. Its name says it too ("Theme: Dark"). It opens a menu on the Page surface with a hairline border, a 12px radius and `--shadow-menu`: the label "Theme" in Ink Soft, then three radio rows, 44px tall, each an icon and a name. Auto carries "Follows your phone". The chosen row is Green Tint with a Gumbad Green name, like the current Library section. A tap chooses and closes; arrow keys preview a theme in place; Enter or Esc closes and returns focus to the button, and so does tapping outside or a page change. The choice is kept on the device (`kalam-e-raza.theme.v1`; Auto removes the key). `window.krTheme` in `index.html` applies it before the first paint, by setting `data-theme` on `<html>` and the browser's `theme-color`, so a saved Dark never flashes white. A rule that has to tell the themes apart outside `light-dark()` must check `data-theme` as well as `prefers-color-scheme`, as the hero search box does. *Why a top-bar icon:* the owner chose it over a settings section or the footer so it can be found from any page (16 Dec).

**Features Page.** `#features`, linked from the footer (beside About) and from About's "How to use it". It lists everything the app does in five sections (Find a kalaam, Read and understand, Recite, Keep and share, Offline and private), as About's term-and-description rows. Counts and names (occasions, subjects, meanings) come from the data. It ends with a Draft Note, so the footer's draft line hides there. About stays the short "what and how far to trust it" page; Features is the detail.

**Continue Reading.** The first card on Home once the reader has opened a kalaam: Green Tint under one gold thread (like a linked couplet), with a Gumbad Green label, the title in Title type (at most three lines) and "<collection> · couplet N of M". It opens the kalaam at that couplet. Up to four more recent kalaam follow as rows. Both are kept on the device only.

**Poet Filter.** On subject and theme pages with more than one poet: a chip row, "All poets" plus each poet present with a count, using `aria-pressed`. It is one scrolling row that runs to the screen edge, never a wrapped block, and the chosen chip scrolls itself into view. Counts carry a hidden " kalaam". While the list is filtered, rows drop the poet name, because the chip already names it.

**Counts.** Every number says what it counts: "22 couplets" on kalaam rows, "N kalaam" on poets, subjects, themes and occasion chips. Filter chips may keep the unit as hidden text.

**Poet names in navigation.** A poet is named by the collection's short name ("Ala Hazrat", "Hasan Raza") everywhere navigation names them: Library rows, chips, the poet page heading, Back and the kalaam's from-line. The book title ("Hadaiq-e-Bakhshish") is the poet page's subtitle.

**Search Box.** A Page-coloured field (white, or Night in dark with a hairline) on the green hero, 50px tall, with a 12px radius and a 16px input (so iOS does not zoom). On the search page it sits on the page with a hairline border instead. A tap on any search link (the tab, the Home box, a Search button) puts the cursor in the box so the keyboard is up at once. On iPhone, which raises the keyboard only for a focus made inside the tap, the tap focuses a hidden stand-in field and the box takes focus from it when Search opens (`searchTap` in App.jsx). Arriving without a tap (Back, a shared link, "Find in all kalaam") focuses the box only where there is no touch keyboard, so on a phone the keyboard never covers results the reader came back to.

**Chips.** Pills on Green Tint with a hairline border, at least 40px tall, with 15px text and an optional soft count in 600 weight. When active (`.on`) a chip fills Gumbad Green with white text. Subject chips on a kalaam page are outlined (Gumbad Green border and 600 text on Green Tint) and lead the one chip row; Recite keeps the header's only fill. They scroll horizontally. On Search the only filter row is the poets (`aria-pressed`); themes are reached from Browse or by typing, where a matching theme appears as a "Theme:" chip, so the search page doesn't open on forty chips.

**Tabs.** Text tabs at least 44px tall in Ink Soft 600. The active tab turns Gumbad Green with a 3px underline.

**List Row.** A full-width button with a hairline bottom rule, at least 52px tall. It holds an optional right-aligned number, the title in List Title type with an optional label line, and a soft count on the right. Fav rows add a 40px heart button.

**Couplet (signature component).** The verse in Verse type. Every word that has a meaning is a button with a dotted Gumbad Green underline at 45% opacity, offset 5px. A selected word fills Gumbad Green with white text. The two misras of a couplet are .8em apart (1em in Recite), well beyond the 1.6 leading between the halves of a wrapped misra, so a wrapped couplet never reads as four lines of verse. Below the verse, theme tags (13px pills with a 40px hit area) wrap on their own row, then a fixed row holds the couplet number on the left and Fav, Copy and Share on the right. Share sends one text through the phone's share sheet: the verse, "— poet, kalaam", and the couplet's own link (`#k-<id>-s<n>`). The link is inside the text rather than in the share's url field, because WhatsApp on iPhone keeps only the url and drops the text. Where the browser can't share, the same text is copied, and the button says "Copied with link" in place. *Why:* a couplet link opened at its couplet, but no control ever gave the reader one; and the owner wants the verse to travel with the link, not the link alone (owner reports, 16 Dec).

**Report a problem (sheet).** A 40px flag button ends the picked couplet's row (aria-label "Report a problem with couplet N"), and a "Something wrong in this kalaam? Report a problem" line sits after the themes on every kalaam page. Both open the same bottom sheet (the Word Meaning sheet's shell, without the drag): Where (the whole kalaam or a couplet, quoted with a Thread gold rule), What's wrong (five issues), Describe it (required, at least 5 characters, max 1000), and a Green Tint line, "Reporting as *name* · *phone or email*", with Change (the details are edited in the same sheet and the words written so far are kept). A reader who hasn't given their details gets the "Who is reporting?" details sheet first, and the report form opens for the same couplet when they save. Fields are 16px so iOS doesn't zoom. An empty description is caught in place: a Heart Rose message, the box marked invalid and focused. Send says "Sending…"; on success the form becomes a thank-you with a Done button that takes focus; a network failure shows an alert and keeps every word for a retry. A draft note says exactly what is sent. Reports go to the editor's Google Sheet through an Apps Script web app (`scripts/report-sheet.gs`), so the site stays static; without `VITE_REPORT_URL` at build time no Report control shows. *Why:* the text is a draft awaiting checking, and readers who know the kalaam are the fastest way to find its mistakes (owner request, 15 Dec).

**Reader details (page and sheet).** One form everywhere: Your name, then a "Phone or email, one is enough" group. Errors sit under their field in Heart Rose and say how to fix it; what was typed is kept. A Green Tint note says where the details go. Two buttons of equal size end it (`.acts.two`): the filled one saves, the outlined one is Skip for now, Not now or Remove my details. The **first-open page** shows this form once, in place of the first page that is not a kalaam, with no tab bar and no footer links, and Skip as an underlined word in the top bar so it stays in view above the keyboard; Esc and Back also mean Skip. `#details` is the same page for adding, changing or removing. The **details sheet** (the Sheet shell) carries the form in front of Report and Collections, with a title that names the reason. *Why:* the owner wants to know who reads and to reach a reporter; the reader must be able to say no in one tap and still read everything (owner request, 16 Dec; ia.md §9).

**Lock.** A 14px gold line lock (Gold Ink; Thread Band on the green band), never a filled shape. It sits on the corner of the Collections tab icon, inside Add to collection, on the shelf's meta line and on Unlock Collections (there it takes the button's ink). The words say "locked" to a screen reader.

**Shelf.** A collection shown whole on Green Tint: a verse-face title, a meta line, and the kalaam as a numbered list under one Thread gold rule; five at most, then "and N more". Locked, it lists the reader's own Fav kalaam as "Your first collection", readable, never blurred. Unlocked, the same card takes a title field and the one filled button on the page, "Create with these N kalaam". With no Fav it shows three real Milad kalaam, labelled "An example".

**Collections list and a collection.** The list is rows (title in the verse face, count and first two kalaam on the label line, a chevron). A collection page has the title as h1, a meta line (Collection · N kalaam · Private, on this phone) and one outlined button, Edit and reorder. Rows are numbered; in Edit each row gets three 44px icon buttons (up, down, remove) that share the label line on phones. Removing leaves "Removed … Undo" in the row's place on Green Tint, with focus on Undo. Rename and a Heart Rose "Delete this collection" sit in a Green Tint panel under the list; Delete asks first, and its toast carries Undo. "Add kalaam" lists the Fav kalaam not yet in it, each with an outlined + Add.

**Next in collection.** A kalaam opened from a collection gets one line above Previous and Next: the collection's title as a link (with the stack icon) and "2 of 5" in tabular figures. Previous and Next then follow the collection's order, and each replaces the last in history, so one Back returns to the collection (owner, 16 Dec).

**Add to collection.** An outlined 40px button in the kalaam header after Fav; on phones it takes a second row and keeps its label (owner, 16 Dec). It shows a lock, a plus, or a check with "In N collections". Its sheet lists the collections as 52px checkbox rows with a title field for a new one, and says what changed in a green status line.

**Hint card.** A Green Tint note with a bold lead, one line, a text link and a 44px ×. At most one on a page, never inside the verse, gone for good once dismissed; dismissing one quiets the rest for a week (`reader.js`, `hintFor`).

**Toast.** One line above the tab bar, Ink on Page reversed, flat. 3.5 s, or 7 s with Undo; it waits while hovered or focused. Sheets say their own news inside themselves, because the page behind them is inert.

On a kalaam page, Fav, Copy and Share show only under the **picked** couplet, so a long kalaam reads as verse rather than as a column of button pairs. A couplet opened from a link starts picked. A tap anywhere on a couplet that isn't a word picks it, and the couplet number, followed by a small ⋯ mark so it reads as tappable, is a 40px button (`aria-expanded`, named "Couplet N: Fav, copy or share") that does the same from the keyboard and closes it again. On hover devices the number turns Gumbad Green while the couplet is under the pointer. A saved couplet that isn't picked keeps a small 16px heart beside its number. In lists of single couplets (search results, Fav, theme pages, the Sher of the day) Fav, Copy and Share always show, because each item there stands alone. A couplet opened from a link sits on Green Tint under one gold thread, like the lit couplet in Recite.

**Meaning Sheet.** A bottom sheet with 18px top corners, at most 75vh tall, rising in 280ms with a grab handle. Swiping the handle or heading down closes it: it follows the finger, closes past 80px or on a flick, and otherwise settles back. Everything outside it is inert while it is open. It shows the headword in Crimson Pro 700 at 32px, the origin in Ink Soft, and the meanings as a 17px list. A "Find in all kalaam" action sits below, then a draft or Rekhta source note.

**Buttons.** A secondary style only: Page fill, hairline border, 8px radius, Gumbad Green 600 text at 14px, and at least 40px tall. Fav buttons turn Heart-coloured when on, and the heart pops (scale 1.35 over 0.28s).

**Verse Size Control.** Two buttons, A− and A+, in the kalaam header next to Fav. They step the verse type through ×1, ×1.15, ×1.3 and ×1.5 (`--vs` on `<html>`); interface type does not change. The choice is kept on the device (`kalam-e-raza.size.v1`) and applies to every kalaam. A button is disabled at the end of the range.

**Recite (signature).** A full-screen reading mode opened from the kalaam header, at the couplet across the middle of the screen (or the linked one). The bar shows Done, the size control, the kalaam's title and the count. Verse is set at ×1.3 of the reader's size (×1.5 at 900px and up), so every size step shows. The current couplet sits on Green Tint under one gold thread; the others use Ink Dim. A tap on a couplet lights it; a tap on the lit couplet moves to the next. Only the lit couplet's words open meanings, so a tap elsewhere never opens the dictionary. Previous and Next, arrow keys, Page Up/Down, Space, Home and End do the same moves without touch. The Screen Wake Lock keeps the phone awake, with a one-line note where the browser lacks it. "Done" or Esc returns to the same couplet.

**About page (`#about`).** Plain headed text in the one column, with no cards. It opens with what the site is, then the poet rows, then two definition lists ("How to use it", "How far to trust it") with 600-weight terms. It closes with a Draft Note. Every count is read from the data, so it never goes stale. A 44px "About this site" link in the footer reaches it from every page.

**Draft Note.** Label text on Green Tint with an 8px radius. It marks content still awaiting review.

**Focus.** Every interactive element shows a 3px Zari Gold outline offset by 2px on `:focus-visible`.

## Do's and Don'ts

### Do:
- **Do** keep every screen to one reading column of at most 720px.
- **Do** set verse only in Crimson Pro italic, with a line height of 1.6 inside a misra, a wider pause between misras, and hanging-indented lines.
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
- **Don't** lift surfaces with shadows beyond the three in the Shadow Vocabulary.

### Rules from the owner's corrections
Each rule below came from a decision the owner made during review. The reason is kept with it so a later change can tell whether the rule still applies.
- **Do** let any tap on a couplet in Recite light it, and let a tap on the lit couplet move on. *Why:* the light is the reciter's bookmark. Lighting only the next couplet lost their place whenever they looked away (Phase 8, 14 Dec).
- **Do** let only the lit couplet's words open meanings in Recite. *Why:* in a gathering a stray tap must never cover the verse with a sheet (Phase 8).
- **Do** show Fav, Copy and Share only under the picked couplet on a kalaam page. *Why:* twenty identical button pairs made a kalaam read like a form. The actions are still one tap away (Phase 8 cut list, built in Phase 9).
- **Don't** put a wall of filter chips on Search. Keep only the poet filter. *Why:* about forty theme chips buried the search box and duplicated Browse (Phase 8 cut list).
- **Do** outline subject chips (Gumbad Green border, 600) rather than fill them. *Why:* the kalaam header's only filled control is Recite, so the main action stays unmistakable (Phase 8).
- **Do** keep home and footer copy to one line where it can be. Fold credits under "Sources and credits". *Why:* the owner chose shorter copy over complete copy on the first screen. The credits stay one tap away and are never removed (Phase 8).
- **Do** let the tagline wrap to two lines on phones rather than shrinking or cutting it (Phase 8).
- **Do** keep a text size control on every reading surface. *Why:* the first interview put readability while reciting first, and the reader asked for one (Phase 2, H7).
- **Do** keep the four destinations at the thumb on phones (bottom tab bar) and mark the current one on every page. *Why:* the owner found the top-bar navigation out of reach and got lost going back. The audit measured the nav 773px above the thumb and no "you are here" on 6 of 9 pages (Phase 3 reopened, 14 Dec).
- **Do** label Back with the name of the page it goes to, and return to the same scroll position. *Why:* "Back", "Browse", "All subjects" and "All themes" pointed to different places, and a poet page opened from Home said "Browse" (14 Dec).
- **Don't** put full lists on Home. Home is for picking up where you left off and for ways in; lists live in the Library. *Why:* the old Home ran 8 screens and duplicated Browse (14 Dec).
- **Don't** put chips, tags or notes between a kalaam's title and its first couplet. Subject and theme chips and the draft note go below the text. *Why:* the reciter opens a kalaam to read verse 1; on a phone it had slipped to 45% down the first screen (Phase 8 re-run).
- **Don't** repeat the Library on Home. The tab is always there. *Why:* "one home for each thing" (Phase 8 re-run).
- **Do** switch Library sections from a menu (a "Sections" drawer on phones, a sticky side menu at 900px and up), with theme groups folded open one at a time and listed in the menu. Subjects and occasions are tiles on Green Tint (no shadow); poets are rows with a two-letter monogram. *Why:* the owner found the tab strip and the long nested theme list poor and the app "too simple" (14 Dec). This relaxes "no cards" for these few-item index pages only; verse pages stay card-free.
- **Do** open the Library on Occasions and order its sections by the job: Occasions, Subjects, Poets, Themes. Keep the phone drawer and its list of theme groups. *Why:* the review found Occasions four taps deep for the job its own lead line names; the owner kept the drawer they asked for, but put the gathering first (Phase 8, 15 Dec).
- **Do** show a theme's count in the page's own figures and one shape, "N kalaam · M couplets", with the non-zero figure in full ink. *Why:* a tile said "22 kalaam" and its page "7"; a reciter who sees that stops trusting every number (Phase 8, 15 Dec).
- **Do** keep the Fav heart on kalaam list rows. *Why:* the owner kept it at the Phase 8 re-run gate (both reviewers had suggested cutting it), so saving from a list stays one tap.
