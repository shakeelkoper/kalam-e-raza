# Design plan: Kalam-e-Raza (Phase 4)

13 Dec 2026. The director is awwwards, used for concept, art direction and craft rules only. **Status: awaiting approval. No code is written until this plan is approved.**

## 0. Brief and stack

**Brief**
- **Subject:** a reader for the na'at and kalaam of Ala Hazrat and the poets after him, in Roman Urdu.
- **Audience:** naat khwans first, then devotees, learners and diaspora families (PRODUCT.md).
- **The site's job:** get the right words in front of a reciter, readable, in seconds (J1), and explain them in place (J2).
- **The one confirmed finding:** reciters read from the phone while reciting, and readability matters most (research.md, interview 1).

**Stack**
- **Stays on React and Vite**, because it is the existing project.
- **No GSAP, Lenis, WebGL or loader.** PRODUCT.md requires the site to stay light and fast on slow data. Motion is CSS only, on transform and opacity.
- **Same craft bar** as the awwwards skill: one signature moment, every static frame composed, AA contrast, 60 fps, and a designed reduced-motion path.

## 1. Three concepts

| | A. Hashiya (margin gloss) | B. Mehfil lamp (Recite view) | C. Radif spine |
| --- | --- | --- | --- |
| **Idea** | A word's meaning appears like a scholar's note in the margin of a manuscript | When you recite, the page becomes a lamp-lit lectern: one couplet bright, the rest dim, and the screen stays awake | The repeating end-word of every line (the radif, e.g. "Tera") lines up and is marked, so the poem's form shows |
| **Territory** | The material: manuscript and commentary | Place and ritual: the mehfil | Form: the ghazal's own structure |
| **Signature** | On desktop the meaning opens in the margin, joined to the word by a gold thread; on phone, the sheet | **Recite:** large verse, one couplet lit, tap or swipe to move on, screen kept awake | Each radif ends its line on a fine gold thread |
| **Anchor** | Glossing is how this poetry has long been studied | Interview 1: reciters read the phone while reciting, and readability matters most | Most kalaam here repeat a radif; in 1-1, "Tera" ends every line |
| **Serves** | J2 | **J1, the top job** | Reading rhythm (not a job) |
| **Originality** | 4 | 4 | 5 |
| **Fit** | 4 | **5** | 3 |
| **Feasible in code** | 4 | 4 (Screen Wake Lock API: Chrome, Edge, Safari 16.4+) | 3 (radif detection fails on kalaam without one) |
| **Portability** (lower is better) | 3 | 2 | 1 |

**Pick: B, Mehfil lamp.** It is the only concept that serves the top job and the one piece of evidence there is. C stays on file as a later typographic detail. It would be a second signature now.

## 2. Concept card

```
Idea:        Kalam-e-Raza is a well-kept diwan that becomes a lamp-lit lectern when you recite.
Metaphor:    A bound book of poetry on a reciter's stand at a mehfil.
Signature:   Recite view on every kalaam: verse at lectern size, the current couplet lit and the
             others dimmed, next couplet on tap or swipe, screen kept awake.
Emotion:     First 3 seconds: calm and certain. "The words are here, and I can read them."
Motion verb: Settle like a page: short, soft, nothing bounces.
Screenshot:  One couplet lit in large italic on the page, the couplets around it softly dimmed,
             a fine gold thread marking the current one.
```

**Still page, on purpose.** This is a quiet brief: a reading site used in a gathering. Nothing moves while the reader is idle. Life comes from the responses (press, open, advance) and from the Recite signature.

## 3. Art direction system

The world stays **"The Well-Kept Diwan"** (DESIGN.md). This is a refinement, not a redesign: same fonts, same green and gold, same single column.

### Palette (measured, both themes)

All pairs pass WCAG AA after the two fixes marked ✱.

| Role | Light | Dark | Use | Contrast |
| --- | --- | --- | --- | --- |
| Page | #ffffff | #0f1513 | Reading ground | |
| Ink | #16201c | #e8efe9 | Verse, body | 16.7 / 15.8 |
| Ink Soft | #5b6b64 | #9fb1a8 | Meta, labels | 5.6 / 8.2 |
| Green Tint | #eef5f1 | #15221c | Chips, notes, lit couplet | |
| Gumbad Green | #0e5a3a | #3fa274 | Binding, links, active | 8.3 / 5.8 on page |
| On Green ✱ | #ffffff | **#0f1513** | Text on a green fill | 8.3 / **5.8** (was 3.2 in dark) |
| Zari Gold, thread | #a87a1d | #d7ad55 | Focus rings, the Recite thread (lines only) | 3.8 / 8.8 (non-text, needs 3) |
| Zari Gold, ink ✱ | **#87601a** | #d7ad55 | Small gold words ("Sher of the day") | **5.1** on tint (was 3.5) / 7.8 |
| Heart | #d92d4a | #ff6b7d | Fav only | 4.8 / 6.7 |

**Dimmed couplets in Recite** keep at least 3:1 against the page. Verse there is at least 24px, which counts as large text. They are quiet, never illegible.

### Type

Crimson Pro and Source Sans 3 stay, because the brief wins.

**Verse sizes**
- **Base:** clamp(19px, 5.2vw, 23px), or 24px at 900px and wider.
- **Reader steps (A−/A+):** ×1, ×1.15, ×1.3, ×1.5, as tokens.
- **Recite view:** at least ×1.3, or the reader's step if that is larger.

**Orphaned words: fixed without shrinking the type.** Readability comes first, so the size stays.
- Each misra gets `text-wrap: balance`, so a long line breaks into two even halves instead of leaving "Tera" alone.
- The hanging indent stays.

**Interface sizes**
- Nav labels go from 11px to 12px, the floor for small UI text.
- Every other step stays as DESIGN.md lists it.

### Tokens: three layers, as CSS custom properties

1. **Primitives.** Raw values: `--green-700: #0e5a3a`, `--green-400: #3fa274`, `--gold-500`, `--gold-700`, `--ink-900`, and so on.
   - Space: 4 / 8 / 12 / 16 / 20 / 24 / 28 / 40.
   - Radius: 4 / 8 / 12 / 18 / pill.
   - Verse steps.
   - Durations: 120 / 200 / 280 ms.
   - One ease: `cubic-bezier(.2, .7, .2, 1)`.
2. **Semantic.** Built from primitives with `light-dark()`: `--surface`, `--surface-tint`, `--text`, `--text-soft`, `--accent`, `--on-accent`, `--thread`, `--gold-ink`, `--focus`, `--line`.
3. **Component.** `--chip-*`, `--btn-*`, `--sheet-*`, `--verse-size`, `--recite-*`.

**One radius rule:** radius grows with the surface.
- 4px on a word.
- 8px on controls and notes.
- 12px on the search box and cards.
- 18px on the sheet.
- Full pills for chips and icon buttons.

That folds the current 10, 14 and 22px values onto the scale.

**Spacing.** The current 14, 18 and 22px gaps move to the nearest step: 12 or 16, 16 or 20, and 20 or 24, set one by one so the rhythm is kept.

### Motion language

- **Verb:** settle like a page.
- **Speeds:** press 120 ms; state changes (chip, tab, size step) 200 ms; the sheet rising and Recite moving to the next couplet 280 ms.
- **Ease:** one only, `cubic-bezier(.2, .7, .2, 1)`.
- **What moves:** opacity and transform only.
- **Reduced motion:** everything is instant, and Recite still works.

## 4. Composition (phone, 390px)

```
KALAAM PAGE                         RECITE VIEW (signature)
┌──────────────────────────────┐    ┌──────────────────────────────┐
│ Kalam-e-Raza   Search Browse Fav│  │ ‹ Done          A− A+   3/25 │
├──────────────────────────────┤    │                              │
│ ‹ Back       Recite  A− A+  ♡ │    │  (couplet 2, dimmed)         │
│ Ala Hazrat › Hadaiq, Vol 1 › 1│    │ ──────────── gold thread ─── │
│ Waah Kya Jood o Karam         │    │  Faiz Hai Ya Shah e Tasneem  │
│ 25 couplets · Book page 35    │    │      Niraala Tera            │
│ [Naat] Awsaf · Shafa'at …     │    │  Aap Pyaasoñ Ke Tajas'sus Me │
├──────────────────────────────┤    │      Hai Darya Tera          │
│ Waah! Kya Jood o Karam Hai    │    │ ──────────────────────────── │
│   Shah e Bat'ha Tera          │    │  (couplet 4, dimmed)         │
│ 'Nahiñ' Sunta Hee Nahiñ       │    │                              │
│   Maangne Waala Tera          │    │   tap lower half: next       │
│ 1                     ♡  Copy │    │   tap upper half: previous   │
└──────────────────────────────┘    └──────────────────────────────┘
```

- **Recite** sits beside A−/A+ in the kalaam header. It replaces the "reading view" that ia.md §7 had deferred until H3 failed: interview 1 made readability the top priority, so it comes forward.
- **Inside Recite:**
  - Words still open their meaning on tap. The tap zones are the margins, not the words.
  - The Screen Wake Lock keeps the phone awake. If the browser lacks it, a one-line note says "Keep your screen on".
  - Esc or "Done" returns to the same couplet on the kalaam page.
  - The arrow keys and Space step through couplets on desktop.

## 5. Genericness test

**What a generic model would produce for "Islamic poetry reading site":**
- a hero gradient with a mosque silhouette
- gold arabesque borders
- three feature cards
- a gold-on-green "luxury" palette
- a calligraphy loader

**This plan avoids all of them.**
- The palette stays flat green and white, with gold kept to threads.
- There are no ornaments.
- The signature is a working tool for a real moment: reciting at a mehfil.

**Changed after the test**
- The first draft had a gold-filled "lit" couplet. That broke the Gold Thread Rule and read as "luxury". It is now a Green Tint ground with one gold thread.

## 6. What Phase 4 delivers if approved

1. **Three-layer tokens** in `src/styles.css`, with every current literal value mapped onto them (this clears the Impeccable detector's advisory off-scale findings).
2. **The two contrast fixes** (✱).
3. **Verse wrapping:** `text-wrap: balance` on each misra, and verse steps as tokens.
4. **DESIGN.md updated** with every token, the concept card, and the Recite signature as a planned component.

**Later phases**
- Phase 5 builds the Recite and size controls as components.
- Phase 6 builds the Recite screen.
- Phase 7 tunes its motion.
