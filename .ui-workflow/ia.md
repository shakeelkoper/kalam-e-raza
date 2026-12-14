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

## 8. Revision, 14 Dec 2026: Phase 3 reopened for flow and navigation

The owner reopened this phase after Phase 9 because the flow and the navigation felt wrong. They named all four problems: the nav is out of thumb reach, Home is too long and mixed, Browse overlaps Home, and they get lost going back. They asked for a full usability and navigation evaluation and chose a **bottom tab bar**.

### 8.1 Audit of the shipped site (ux-heuristics; measured at 390x844)

| # | Finding | Evidence | Heuristic | Sev. |
| --- | --- | --- | --- | --- |
| N1 | All navigation is at the top, far from the thumb | Nav bar bottom edge is 773px above the bottom of an 844px screen on every page | Fitts / thumb zone; Consistency with mobile platforms | 3 |
| N2 | Home is a dump: hero, Sher of the day, subjects, occasions, poets, then 81 kalaam | 8.1 screens, 88 rows | Aesthetic and minimalist; Recognition | 3 |
| N3 | The same entry points live in two places (poets, subjects, occasions on Home and on Browse) | Home and Browse both list them; Browse has 4 H1s with Poets last | Consistency; Krug: one obvious place | 3 |
| N4 | No "you are here" on 6 of 9 pages (kalaam, poet, subject, theme, About, Home) | No `aria-current` in the bar on those pages | Trunk Test | 3 |
| N5 | Back is labelled four ways (Back, Browse, All subjects, All themes) and doesn't always go where it says: a poet page opened from Home says "Browse" | Measured per page | Consistency; Match (labels must be honest) | 3 |
| N6 | Nothing remembers where you were: no continue reading, no recent kalaam | Reciters return to the same kalaam before each gathering (research.md J1c) | Recognition over recall | 3 |
| N7 | Long lists can't be narrowed: Naat is 25 screens, 212 rows, no poet filter | `#subject-naat` | Flexibility and efficiency | 3 |
| N8 | Going Home means tapping the wordmark, which nothing signals | Home has no nav item | Visibility | 2 |
| N9 | Two searches (the Home hero box and the Search page) with different placeholders | Home and `#search` | Consistency | 2 |
| N10 | A kalaam page has Back *and* a trail *and* prev/next. Three ways out, none labelled with where it goes | `#k-…` | Minimalist; Trunk Test | 2 |

Score before (ux-heuristics quick diagnostic): **6/10**. The navigation rows fail (no "you are here", nav location, inconsistent Back), with several major issues and no catastrophic ones.

### 8.2 Tasks, before and after (taps, and screens scrolled)

| Task | Before | After |
| --- | --- | --- |
| Reopen the kalaam I was reading yesterday, at the same couplet | Recall a line, then Search, type, tap: 2 taps plus typing, then find the couplet again | **1 tap**: Home, Continue reading |
| Open a kalaam by a poet I know | Scroll 2.5 screens on Home, poet, row: 2 taps | Library (opens on Poets), poet, row: **3 taps, no scroll** |
| Find a Naat by Owais Qadri | Subject page: scan 212 rows (25 screens) | Subject page, then Owais Qadri chip: **1 tap, 41 rows** |
| Choose for a Milad | Scroll 2 screens, chip, row: 2 taps | Home occasion row (first screen) or Library, Occasions: **2 taps** |
| Get Home from anywhere | Tap the wordmark (hidden) | **Home tab**, always visible |
| Search | Home box or Search page | **Search tab**, one place, with recent searches |

### 8.3 Navigation pattern (new)

- **Bottom tab bar on phones (<900px):** Home · Library · Search · Fav. Each tab has an icon and a label, is at least 56px tall, and sits above the iOS home indicator (`env(safe-area-inset-bottom)`). The current tab is marked by `aria-current="page"`, a filled icon and Gumbad Green text. Every page belongs to exactly one tab, so "you are here" always shows.
- **On a kalaam page the bar hides while you scroll down to read and returns on scroll up**, or at the end. Under reduced motion it shows and hides without sliding. It never hides on other pages.
- **On wide screens (900px and up)** the same four items sit in the green top bar beside the wordmark, as labelled links. Bottom bars feel wrong on desktop.
- **Slim top bar, one Back rule.** Inner pages show one Back control at the top left, labelled with the name of the page it goes to. If you came from a page inside the app, Back returns there (`history.back`) and shows that page's title. If you arrived by a shared link, Back goes up to the parent (kalaam to poet, poet to Library) and shows the parent's name. The trail goes. The poet and collection become plain links in the kalaam's meta line.
- **Routes:** all existing hashes keep working. Library's four segments get their own shareable routes: `#poets`, `#subjects`, `#occasions` and `#themes`, which stays the Themes segment. `#poet-…`, `#subject-…` and `#theme-…` pages live under the Library tab. `#about` lives under Home.

### 8.4 Sitemap (new)

```mermaid
flowchart TD
  subgraph Tabs["Bottom tabs"]
    Home["Home #"]
    Library["Library #poets · #subjects · #occasions · #themes"]
    Search["Search #search"]
    Fav["Fav #fav"]
  end
  Home --> Continue["Continue reading → Kalaam at the couplet"]
  Home --> Recent["Recent kalaam (up to 5)"]
  Home --> Sher["Sher of the day → Couplet"]
  Home --> OccRow["For an occasion (row) → Occasion"]
  Home --> About["About #about"]
  Library --> Poet["Poet #poet-id"]
  Library --> Subject["Subject #subject-id (poet filter)"]
  Library --> Occasion["Occasion #theme-id"]
  Library --> Theme["Theme #theme-id (Kalaam | Couplets)"]
  Poet --> Kalaam["Kalaam #k-id"]
  Subject --> Kalaam
  Occasion --> Kalaam
  Theme --> Kalaam
  Search --> Kalaam
  Search --> Couplet
  Fav --> Kalaam
  Fav --> Couplet["Couplet #k-id-sN"]
  Kalaam --> Couplet
  Kalaam --> Recite["Recite (full screen)"]
  Kalaam --> Word["Word meaning (sheet)"]
  Word --> Search
```

### 8.5 Content model per screen (what changes)

- **Home:** first come Continue reading (the last kalaam and couplet, one card) and Recent (up to 4 rows; built that way in Phase 6, so the card plus rows show 5 kalaam), both only once there's history. Then Sher of the day, then a "For an occasion" chip row, then a "Browse the library" link set (Poets, Subjects, Occasions, Themes), then About. The hero search box becomes a tap target that opens the Search tab, so there is one search. The 81-kalaam list and the poet tabs move to the poet pages.
- **Library:** a segmented control (Poets · Subjects · Occasions · Themes) under one H1 "Library". Poets is the default segment; each segment is a route.
- **Subject and Theme pages:** poet filter chips (only poets that have kalaam there) with counts. Theme pages get a Kalaam | Couplets switch instead of two stacked lists.
- **Kalaam:** the slim bar holds Back and, once the title scrolls away, the title. The header keeps Recite, A−/A+ and Fav. The meta line links the poet and collection. Prev and next stay at the end. Reading position is saved on the device (the couplet across the middle of the screen) for Continue reading.
- **Search:** with an empty box it shows recent searches (up to 5, on the device, clearable) and the poet chips.

### 8.6 Flows for the top jobs (new)

- **J1 Recite, returning:** Home, then Continue reading (lands on the saved couplet), then Recite. 2 taps.
- **J1 Recite, from a remembered line:** Search tab, type, tap the couplet, then Recite. 3 taps.
- **J1 Recite, from a shared link:** the link opens at the couplet; Back reads "Kalaam-e-Hasan" and goes up there.
- **J2 Understand:** on any couplet, tap a dotted word to open the sheet, then close it or swipe it down. Unchanged.
- **J3 Choose for the gathering:** Home's occasion row, or Library then Occasions or Subjects, then the occasion or subject, then a poet chip to suit the audience, then the kalaam.

### 8.7 Not changed

Hash routes, the meaning sheet, Recite, the size control, draft notes, credits, tokens and type. The look stays the Well-Kept Diwan; only where things live and how you move between them changes.

### 8.8 Result (measured again at 390x844, same pages as 8.1)

| Measure | Before | After |
| --- | --- | --- |
| Nav distance from the bottom of the screen | 773px (top bar) | **0px** (tab bar; top bar on 900px and up) |
| Pages with "you are here" | 3 of 9 | **11 of 11** |
| Back labels | 4 wordings, one dishonest | **One rule**: the name of where it goes, back to the same scroll position |
| Home length | 8.1 screens, 88 rows | **1.8 screens** |
| H1s on the browse page | 4 | **1** ("Library") |
| Naat narrowed to one poet | not possible (212 rows) | **1 tap** |
| Reopen yesterday's kalaam at the couplet | recall plus search | **1 tap** (Continue reading) |
| Lighthouse a11y / best practices / SEO (kalaam page) | 100 / 100 / 100 | 100 / 100 / 100 |
| Impeccable detector (6 pages) | 0 | 0 |
| e2e | 16 passed | **25 passed**, 1 skipped (the hiding-bar test is phone only); 75 of 75 with `--repeat-each=3` |

Score after (ux-heuristics quick diagnostic): **8/10**. The navigation rows now pass. What remains is minor (severity 2): couplet actions sit behind the couplet number, and search ranking.

**Walkthrough by someone other than the author** (a fresh agent with no project context, phone emulation, tapping only): all 7 tasks succeeded; navigation rated **4/5**. "The context-aware back link is the strongest part of the navigation"; reopening a kalaam at the saved couplet was "the best moment of the test". Fixed from its report:
- the Home Occasions row claimed "from Milad to Urs" (there is no Urs occasion); it now lists the real ones
- the subject count didn't follow the poet filter
- the Library tab now returns to the section last used
- deep in a page the bar now shows the page title beside Back
- the poet chips wrap, so every poet shows
- Library poet rows lead with the poet's known name ("Owais Qadri"), with the collection and full name under it

Left open: tickets T12–T15.
