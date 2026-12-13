# Information architecture: Kalam-e-Raza

Phase 3 of the UI workflow, 13 Dec 2026. Built on `research.md`: J1 Recite it right, J2 Understand, J3 Choose (by audience and familiarity as well as by occasion). Readability is the top priority, per interview 1.

## 1. Conceptual model

Kalam-e-Raza is a **library of diwans** (`DESIGN.md`, North Star "The Well-Kept Diwan"). Readers already know its parts from printed books:

**Poet → collection (diwan) → kalaam → sher (couplet) → word**

Every screen should say where it sits on that chain. Subjects (the 6 kinds) and themes (what a kalaam talks about) are **ways into** the library, not places in it. A kalaam lives in exactly one diwan, and can be reached through many subjects and themes.

## 2. Findings in the current site (Trunk Test and heuristics)

| # | Finding | Heuristic | Severity (0–4) | Fix in this IA |
| --- | --- | --- | --- | --- |
| F1 | No way to make the verse larger, though readability is the top priority (interview 1) | Flexibility; Match with the real world | 3 | Text size control on every kalaam page, remembered on the device (§4, §6) |
| F2 | Top-bar icons (heart, tag, magnifier) have no visible labels, and the tag icon means "Subjects and themes" | Recognition over recall; mystery-meat navigation | 2 | Label them: Search, Browse, Fav (§6) |
| F3 | A poet or collection has no page or link of its own; it is reachable only through home-page tabs | Trunk Test: "where am I?"; consistency | 2 | New Poet page (`#poet-<id>`), linked from the kalaam header and Browse (§3) |
| F4 | The kalaam page shows the poet as plain text; nothing places it in its diwan | Trunk Test: "where am I in the hierarchy?" | 2 | Header trail: Poet › Collection › Kalaam n (§5) |
| F5 | The same theme tag repeats under most couplets (e.g. "Generosity and mercy" on 7 of 1-1's couplets) | Aesthetic and minimalist design | 2 | Themes shown once in the header; couplet tags only where a couplet adds a theme the kalaam's header lacks (§5) |
| F6 | Occasions are mixed in with 38 themes; the occasion path takes a long scan | Recognition; Don't make me think | 2 | "For an occasion" row on Home and at the top of Browse (§3) |
| F7 | Nothing teaches that words can be tapped for meaning | Help and documentation | 2 (untested, see H2) | A slot for a one-time hint on first visit to a kalaam; build it only if H2 fails (§5) |
| F8 | No way to choose by "what these listeners know" | Match with the real world (interview 1) | 1 for now | Deferred: needs a sourced "well-known" list (§7) |

## 3. Sitemap

```mermaid
flowchart TD
  Home["Home #"] --> Search["Search #search"]
  Home --> Browse["Browse #themes"]
  Home --> Fav["Fav #fav"]
  Home --> Kalaam
  Browse --> Subject["Subject #subject-id"]
  Browse --> Occasion["Occasion (theme) #theme-id"]
  Browse --> Theme["Theme #theme-id"]
  Browse --> Poet["Poet / collection #poet-id (new)"]
  Search --> Kalaam
  Subject --> Kalaam["Kalaam #k-id"]
  Occasion --> Kalaam
  Theme --> Kalaam
  Theme --> Couplet
  Poet --> Kalaam
  Fav --> Kalaam
  Fav --> Couplet["Couplet #k-id-sN"]
  Kalaam --> Couplet
  Kalaam --> Poet
  Kalaam --> Word["Word meaning (sheet)"]
  Word --> Search
  Footer["Footer (every page)"] --> About["About #about (Phase 9)"]
  About --> Poet
```

**Route rules**
- Every existing route keeps working. Shared links matter (PRODUCT.md, Operating Context).
- `#themes` keeps its URL but is labelled **Browse**.
- `#poet-<collection id>` is the only new route. Hadaiq is split into Vol 1 and Vol 2 sections on its page.

## 4. Flows for the top jobs

### J1a. Recite it right, from a remembered line (primary)

1. **Home:** the search box is the first thing on the page. Type the remembered line, misspelled or not.
2. **Results:** kalaam whose title matches come first, then couplets that match. Tap the kalaam.
3. **Kalaam:** set the text size with **Aa** (remembered from the last time).
4. Recite. Couplet numbers help the reader keep their place.

Success measures: H1 (kalaam open within 20 s), H3 and H7 (readable at arm's length, size control found within 15 s).

### J1b. Recite it right, from a shared link

1. A WhatsApp link opens `#k-<id>` or `#k-<id>-s<n>`.
2. The kalaam opens, with the linked couplet highlighted. The remembered text size applies.

### J1c. Recite it right, from my own list

1. **Fav** in the top bar opens the Kalaam tab: the reader's saved repertoire.
2. Tap a kalaam, and it opens at the remembered size.

### J2. Understand what I'm saying

1. **Kalaam:** tap an underlined word.
2. **Meaning sheet:** the headword, its meanings and their source (Rekhta link, or a draft note).
3. Close the sheet and carry on reading where they were. Or tap **Find in all kalaam**, which opens Search with that word.

Success measure: H2 (tap within 60 s, unprompted).

### J3. Choose for the gathering

1. **Home:** the "For an occasion" row (Milad, Me'raj, Muharram, Ramzan, Hajj) or the "By poet" row.
2. **Occasion, theme or poet page:** a list of kalaam, each showing its title, opening line, poet and subjects.
3. Open one to check it, then use **Fav** to add it to the programme.
4. Repeat. Fav's Kalaam tab is the programme for the gathering.

Choosing by "what these listeners know" is deferred (F8, §7).

Success measure: H4 (3 kalaam picked in under 2 minutes).

## 5. Content model per screen

| Screen | Shows, in order | Actions |
| --- | --- | --- |
| **Home** | Search box; Sher of the day; For an occasion (5 chips); By subject (6 chips); By poet (7 rows); All kalaam by collection (tabs) | Search, open any path |
| **Search** | Query box; filters (poet, theme); matching subject or theme; kalaam titles; couplets; meaning expansions ("Also searching…") | Filter, clear, open |
| **Browse** | For an occasion; Subjects (6 with Hindi names and counts); Themes by group; Poets (7) | Open any |
| **Subject / Theme / Occasion** | Name, Hindi name, what it covers, count; kalaam list (title, poet and book reference, other subjects); for themes, then the matching couplets | Open, Fav |
| **Poet (new)** | Poet's name, years and collection credit; kalaam list in book order (Hadaiq: Vol 1 and Vol 2); count | Open, Fav |
| **Kalaam** | Trail (Poet › Collection › Kalaam n); title; book page and source link; subjects; themes (once); **Aa** text size; couplets (verse, number, Fav, Copy, couplet-only theme tags); previous and next | Size, tap a word, Fav, Copy, Share (link), move between kalaam |
| **Word meaning** | Headword, origin, meanings, source note or Rekhta link | Find in all kalaam, close |
| **Fav** | Two tabs: Couplets and Kalaam (the reader's list) | Open, remove |

**Text size control (H7)**
- **Where:** in the kalaam page header, next to Fav. It is labelled "Aa".
- **How it works:** it steps through 3 to 4 sizes from the current verse size upward. Each step changes only the verse type; the interface type stays as it is.
- **Memory:** the choice is stored on the device, like Fav, and applies to every kalaam and to Search couplet results.
- **Detail:** Phase 4 sets the exact sizes. Phase 5 builds the control.

## 6. Navigation pattern

- **Top bar (every screen):**
  - The brand, which links to Home.
  - Three labelled buttons: **Search**, **Browse** and **Fav**. Each has an icon plus a short word. The current page is marked.
- **Kalaam pages:** the header trail gives the "you are here". Back goes to wherever the reader came from (browser history), and previous and next move through the book.
- **One term per concept everywhere:**
  - **Kalaam** is the unit. **Couplet** (sher) is the part.
  - **Subject** is one of the 6 kinds. **Theme** is a topic. **Occasion** is a theme in the Occasions group.
  - **Fav** is the saved list.
- **Fewer than 7 choices per row.** Home rows are no longer than the 5 occasions, 6 subjects and 7 poets.

## 7. Deferred and open

- **"Well-known" or "popular with young listeners" (F8).** Interview 1 says this is how reciters choose, but the site has no popularity data and PRODUCT.md rules out tracking. It needs a real source: for example, a list named by the reciters interviewed, with its source shown. Do not invent rankings.
- **Reading view** (verse only, no tags or buttons). Build it only if H3 fails with the text size control in place.
- **Tap-for-meaning hint (F7).** Build it only if H2 fails.
- **Offline (H6).** No change to the IA; Phase 6 owns it as a service worker.
