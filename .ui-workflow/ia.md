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

## 9. Revision, 16 Dec 2026: reader details, gated Report, locked Collections

The owner asked for three things together: a details page (name, email, phone) with Skip on first open; Report a problem only for readers who gave those details, so a report can be traced in the Sheet; and a new feature, private titled collections with no limit on their number, that stays locked until the details are given and is hinted at "in a creative way".

Owner decisions at the start of this phase (shape round, 16 Dec):

| Question | Decision |
| --- | --- |
| Does the details page stand in front of a shared verse? | **No. Verse first.** A shared link opens the couplet; the page shows on the first page that is not a kalaam |
| What must be given? | **Name, plus a phone number or an email** (at least one) |
| Where do Collections live? | **A fifth tab**: Home · Library · Search · Fav · Collections |
| What does a collection hold? | **Kalaam only**, in the reader's order |

Prototype (throwaway, in memory): `.ui-workflow/prototypes/details-collections.html`. Open the file, or `http://localhost:5173/.ui-workflow/prototypes/details-collections.html` while `npm run dev` runs.

### 9.1 Conceptual model

One key, two doors. The reader's details are the key; **Report** and **Collections** are the doors. A reader is in exactly one of three states, and every screen shows which:

| State | How they got there | Report | Collections | What signals it |
| --- | --- | --- | --- | --- |
| **New** | Never asked | Asks for details first | Locked | (nothing yet: the details page comes once) |
| **Skipped** | Tapped Skip, dismissed the invitation on a shared kalaam, or removed their details | Asks for details first | Locked. Collections already on the phone stay readable | Gold lock on the Collections tab and on Add to collection |
| **Known** | Gave name + phone or email | Open, "Reporting as …" | Unlocked | No locks; "Your details" shows the name |

A **collection** is a reciter's programme for a gathering: a title and an ordered list of kalaam. It extends J3 (research.md): until now Fav's Kalaam tab was the only programme a reader could keep. Fav stays the quick "keep this"; a collection is "these, in this order, for that day".

**Private means on this phone.** Collections are never sent anywhere. Only the details and the reports reach the editor.

### 9.2 What is stored where

| Data | On the phone (`localStorage`) | In the editor's Google Sheet |
| --- | --- | --- |
| Reader details | `kalam-e-raza.reader.v1`: `{ id, name, phone, email, sent }`, or `{ skipped: true }` | **Readers** tab: Received, Reader id, Name, Phone, Email, Came from (welcome / report / collections / details page). A change adds a row marked as replacing the earlier one; a removal adds a row asking the editor to delete |
| Collections | `kalam-e-raza.collections.v1`: `[{ id, title, k: [kalaam ids], at }]` | Never sent |
| Hints dismissed | `kalam-e-raza.hints.v1`: `{ off: [hint ids], quietUntil }` | Never sent |
| A report | Nothing kept | **Reports** tab gains Reader id, Name, Phone, Email. The optional Contact field goes |

- **Reader id** is a random id made on the phone. It joins a report to its reader row.
- **Offline.** Saving the details unlocks at once on the phone. The row is sent in the background and retried on the next open until it arrives (`sent`). A reader with no signal is not locked out.
- **Limits the owner should know.** Nothing can be verified without a server, so a made-up number also unlocks. Clearing the browser's data loses the details and the collections. Collections don't follow the reader to another phone. Removing details sends the editor a request to delete the row; the editor deletes it by hand. The details are sent when the reader saves them, not with the first report, and every form says so.

### 9.3 Sitemap (additions)

```mermaid
flowchart TD
  subgraph Tabs["Bottom tabs (5)"]
    Home["Home #"]
    Library
    Search
    Fav
    Collections["Collections #collections (locked or list)"]
  end
  First["First open, not a kalaam"] --> Details["Details #details (welcome: Save or Skip)"]
  Details --> Home
  Home --> Details2["Your details #details (footer link: edit or remove)"]
  Collections -->|locked| Unlock["Unlock sheet (details)"]
  Unlock --> Collections
  Collections --> Collection["Collection #collection-id"]
  Collection --> Kalaam["Kalaam #k-id"]
  Kalaam --> AddSheet["Add to collection (sheet)"]
  Kalaam -->|locked| Unlock2["Unlock sheet"] --> AddSheet
  Kalaam --> ReportGate{"Known?"}
  ReportGate -->|yes| Report["Report a problem (sheet)"]
  ReportGate -->|no| Who["Who is reporting? (details sheet)"] --> Report
```

No screen is reachable only by a deep link: Details from the footer of every page and from each lock, Collections from its tab, a collection from the Collections list.

### 9.4 Flows

**F1. First open, on Home (or any page that is not a kalaam)**
1. The details page shows in place of the page asked for. It has no tab bar: two ways on, **Save and continue** or **Skip for now**, as two buttons of equal size. **Skip** is also in the top bar, so it stays in view when the keyboard is up.
2. It says what the details open (Collections, Report), what is asked (name, and a phone or email), why ("Why ask?", 9.9), and where they go (the editor only, sent on Save).
3. Either button lands on the page first asked for. The page never shows by itself again.

**F2. First open, from a shared link to a kalaam or couplet (J1b)**
1. The verse opens. Nothing stands in front of it.
2. After the last couplet, below Report a problem, one dismissible invitation: "New here? …". Its button opens the details page, and Save or Skip there return to the same kalaam.
3. Dismissing the invitation is a no: it counts as Skip. Otherwise, the first time the reader goes to a page that is not a kalaam, F1 runs, once.

**F3. Report, when not Known**
1. Tap the flag under a couplet, or Report a problem at the end.
2. A sheet asks **Who is reporting?** with the same three fields, the reason ("the editor may need to ask you about it") and "This also unlocks Collections".
3. **Continue to the report** opens the report form for that same couplet. The intent survives the gate.
4. The form shows "Reporting as *name* · *phone or email*" with Change. Change edits the details in the same sheet and comes back with the words already written. From then on Report opens directly.

**F4. Unlock from the Collections tab**
1. The tab carries a small gold lock. The page explains a collection in one sentence and shows a **locked shelf**: the reader's own Fav kalaam, readable, listed as "Your first collection" under the label "From your Fav", with a clasp on the card (with no Fav: an example, labelled "For example"). "Unlock to give them a title and put them in order."
2. **Unlock Collections** opens the details sheet. Saving lands on the unlocked page with a toast.
3. The same shelf is there, now open: the Fav kalaam, a title field, and the primary button **Create with these N kalaam**; under it, "or start an empty one with this title". The promise made while locked is kept. With no Fav: a title field and **Create**.

**F5. Build a programme (J3, new path)**
1. On a kalaam: **Add to collection** (beside Fav). Once the kalaam is in one, the button reads "✓ In 1 collection".
2. A sheet lists the reader's collections with a tick each, and a title field with **Create and add** for a new one. A toast confirms: "Added to “Milad at the masjid”".
3. Collections tab → the collection: its kalaam, numbered in order. Each row has move up, move down and remove; the page has Rename and Delete.
4. Under the list, **Add kalaam**: the reader's Fav kalaam that aren't in it yet, each with + Add, and "Find more in the Library".

**F6. Change or remove details**
1. Footer of any page, or the Collections page → **Your details**: the same form, filled in. **Save changes**, or **Remove my details**.
2. Remove opens a confirmation that names what happens: Report and Collections lock again; the reader's collections, by title, stay on the phone and can still be opened but not changed; the editor is asked to delete the details. **Keep my details** is the primary button.
3. After removal the Collections tab lists the reader's real collections, read-only, with Unlock. No hint card shows again.

### 9.5 Hints toward Collections

Rules: never over or inside the verse; at most one hint card on a page; each card has a × and never returns once dismissed; dismissing one card quiets all the others for a week; cards stop for good once the reader is Known or has removed their details. The locks on the tab and on Add to collection are signifiers, not hints, and stay.

| Hint | Where | Shows when | Says |
| --- | --- | --- | --- |
| Tab lock | Collections tab | New or Skipped | (a gold lock on the icon) |
| Locked shelf | Collections page | New or Skipped | "Your first collection": their own Fav kalaam, readable, with a clasp on the card |
| Locked button | Kalaam header | New or Skipped | Add to collection, with a lock; opens the unlock sheet and then the add sheet |
| Fav card | Fav, above the list | Skipped or New, 3 or more kalaam in Fav | "3 kalaam kept. That is a programme. Give it a title and an order in Collections." |
| Home card | Home, under Sher of the day | Skipped, 3 or more in Fav | "N kalaam in your Fav. Put them in order for your next mehfil." |
| Occasion card | End of an occasion's list | New or Skipped | "Reciting at a Milad? Keep the kalaam you choose together, in your order." |
| Invitation | End of a kalaam | New only (arrived by link) | "New here? …" with Add your details. Dismissing it counts as Skip |

The creative idea is the **locked shelf**: the lock shows the reader's own kalaam, already gathered, rather than a description of a feature. It grows as they keep more in Fav, so the pull rises with use and no pop-up is needed (references.md, 16 Dec). The kalaam are not blurred: hiding a reader's own favourites read as a paywall teaser in the walkthrough (9.10).

### 9.6 Content model per screen

| Screen | Shows, in order | Actions |
| --- | --- | --- |
| **Details** (`#details`), welcome | Heading; what the details open (2 lines); Name; Phone; "or"; Email; where they go; no tab bar | Save and continue, Skip for now |
| **Details**, edit | Heading "Your details"; the filled form | Save changes, Remove my details from this phone |
| **Details sheet** (before Report or to unlock) | Title that names the reason; one line; the same fields | Continue to the report / Unlock, Close |
| **Collections**, locked | H1; one-sentence definition; locked shelf (or, after a removal, the reader's own collections, read-only); what is asked, why, and that collections stay private | Unlock Collections, open a kept collection |
| **Collections**, unlocked | H1; "Private: kept on this phone only"; collections (title, count, first two kalaam); first time with Fav: the shelf with a title field; otherwise a new-title field; Your details | Open, Create with these N kalaam, Create |
| **Collection** (`#collection-<id>`) | "Collection · private"; title; kalaam, numbered in order; empty state; Add kalaam (Fav kalaam not yet in it). Read-only when locked | Open a kalaam, move up, move down, remove, + Add, Rename, Delete |
| **Add to collection** (sheet) | Kalaam title; collections with ticks; new-title field | Tick, Create and add, Done |
| **Kalaam** (changes) | Header gains Add to collection; Report opens the gate when not Known; the invitation for New readers | |
| **Report** (changes) | "Reporting as …" replaces the optional contact field | Change |

### 9.7 Navigation

- **Five tabs on phones:** Home · Library · Search · Fav · Collections. Measured in the prototype at 320px: each tab is 64px wide and the "Collections" label is 61px at 11.5px type, so it fits with 3px to spare. Phase 5 must re-measure with the app's own font and, if it doesn't fit, shorten the label there, not shrink the type.
- **Wide screens:** the same five links in the top bar.
- **The welcome page has no tab bar**: only Save or Skip leave it. Esc and Back count as Skip.
- **Routes:** `#details`, `#collections`, `#collection-<id>`. `tabOf`: `collections` and `collection-…` light Collections; `details` lights Home. `upOf`: a collection goes up to Collections; details to Home. A `#collection-…` id that isn't on this phone shows "This collection isn't on this phone" with a way to Collections.
- **Back** follows the one rule in §8.3.

### 9.8 Checks on the plan before building

Norman's quick diagnostic on the prototype: discoverability yes (lock on the tab, labelled buttons); what happened yes (toasts, "Reporting as", the lock disappears); recovery yes (Skip, edit, remove; typed words kept on an error); mapping yes (the gate sits at the thing it guards); constraints yes (Save is refused with a named reason). **10/10 on paper**. The walkthrough in 9.10 was the real test, and it found what the paper check missed.

Risks found with the heuristics, and how the flow answers them:

| Risk | Heuristic | Sev. if ignored | Answer in the flow |
| --- | --- | --- | --- |
| A form before any value is a login wall; readers leave | NN/g login walls; PRODUCT.md principle 5 | 3 | Skip is a labelled button of equal reach; a shared verse is never gated; reading needs nothing |
| Losing the report the reader came to make | User control | 3 | The gate hands on to the report for the same couplet (F3) |
| "Private" collections, yet details go to a Sheet: mixed message | Match with the real world; honesty (principle 4) | 3 | Every form says what goes to the editor and that collections never leave the phone |
| Nagging hints over the verse | Minimalist design; principle 1 | 2 | One card a page, dismissed for good, none inside a kalaam's couplets |
| Guilt wording on Skip (confirmshaming) | Dark patterns | 2 | "Skip for now" / "Not now"; no penalty text |
| Removing details silently loses collections | Error prevention | 3 | Collections are kept and the page says so before the tap |
| Five tabs crowd a 320px phone | Fitts; consistency | 2 | Measured: fits. Re-measure in Phase 5 |

### 9.9 What else changes, and what is left open

**Changes outside the new screens (for Phases 5 and 6)**
- **PRODUCT.md.** "Free, with no ads and no login" and "No accounts and no tracking" need new words, for the owner to approve: no account and no password; reading needs nothing; a name and a phone or email, given once, open Report and Collections.
- **About and Features** say that only a problem report ever leaves the phone. They must add the details.
- **`scripts/report-sheet.gs`**: a Readers tab; reader columns on Reports; the same checks, caps and formula guard. Then a new deployment version.
- **Report sheet**: the optional contact field goes.
- **The Sheet must be set to Restricted.** It will hold names, phone numbers and emails.

**Open decisions for the owner**
0. **The reason, in the owner's words.** The walkthrough's top finding: nothing said why private, on-phone collections cost a name and a phone number. The prototype now says: "Why ask? The editor would like to know who reads the site, and to be able to reach you about a report. Collections is the thank-you." The owner confirmed on 16 Dec that this is the real reason, so it is the copy.
1. **Order.** Move up and move down are in the flow (F5). Drag to reorder is deferred.
2. **"Next in this collection"** on a kalaam opened from a collection, so a reciter moves through the programme at the mehfil without going back to the list. Recommended, in Phase 6.
3. **Sharing a collection** as a text list of titles and links (WhatsApp). Deferred.
4. **A word for it.** Reciters call their own notebook of kalaam a *bayaz*. It could be used in the hint copy if the owner confirms the word is right for this audience. The tab stays "Collections".
5. **Children.** Diaspora families are an audience (PRODUCT.md). The form asks for a phone or email, so it should say "ask a parent" or stay as it is. Owner's call.

### 9.10 Prototype and walkthrough (16 Dec)

**Prototype checks (scripted, by the author).** All six situations run without script errors; no sideways scroll at 390px and 320px; five tabs fit at 320px.

**Walkthrough by someone other than the author** (a fresh agent, acting only on what the phone showed). All 7 tasks could be completed. Ratings on the first version: why details are asked **2/5** (Report 4, Collections 1); ease of declining **4/5**; ease of making a collection **3/5**. It found no guilt wording, and dismissed hints stayed dismissed.

| # | Finding | Sev. | Fix in the flow | Re-checked |
| --- | --- | --- | --- | --- |
| W1 | No honest reason for locking Collections: they "never leave this phone" yet cost a phone number | 3 | A "Why ask?" sentence on the welcome page, the locked page and the unlock sheet. Wording is the owner's to confirm (9.9, item 0) | Shown on all three |
| W2 | After removing details, the locked page said "Your first collection" as if the reader's real one was gone; no confirmation | 3 | Confirmation names the collections; they stay listed and readable while locked | Pass |
| W3 | "Create" made an empty collection and removed the Fav offer; the "waiting" collection wasn't there after unlock | 3 | The same shelf appears after unlock with a title field and **Create with these N kalaam** | Pass |
| W4 | "In your order" promised four times; no way to reorder | 3 | Move up and move down on each row | Pass |
| W5 | "(082) 555-0142" refused, with the wrong reason | 3 | Brackets, dots, spaces and dashes accepted; the message lists them | Pass |
| W6 | To delete what the editor holds, the page said "ask through Report", which locks on removal; a changed number left two rows | 3 | Removal itself sends the delete request; a change is marked as replacing the earlier row | Pass |
| W7 | Details reached the Sheet before any report existed, though the copy implied they travel with a report | 2 | Copy says "Sent to the site's editor when you save" | Shown |
| W8 | "Change" in the report sheet threw the half-written report away | 2 | Change edits in the same sheet and returns with the text | Pass |
| W9 | From a shared kalaam, Save or Skip landed on Home; dismissing "New here?" didn't count as a no | 2 | Both return to the kalaam; dismissing counts as Skip | Pass |
| W10 | Home hint at one Fav kalaam | 2 | Starts at 3 | Pass |
| W11 | The reader's own favourites, blurred under "Waiting for you", read as a paywall teaser | 2 | Readable, under "From your Fav" | Pass (seen) |
| W12 | "Your details" hard to find; welcome copy pointed to the wrong place | 2 | Link on the Collections page as well as the footer; copy corrected | Pass |
| W13 | Skip was the weaker control, at the bottom of a form | 2 | Equal-size button, and Skip in the top bar | In view at 320×640 without scrolling |
| W14 | Each hint card needed its own dismissal; the Home card came back after a removal | 2 | One dismissal quiets all cards for a week; a removal stops them for good | Pass |
| W15 | Vague email and name messages; "One step, once" for three fields | 1 | Messages say what is needed; "Asked once" | Pass |
| W16 | Giving details for a report unlocked Collections without saying so | 1 | The sheet says "This also unlocks Collections" | Shown |
| W17 | Remove on a row has no undo; Rename and Delete use browser dialogs | 1 | Phase 5: an Undo toast and in-app dialogs (the prototype keeps browser dialogs) | Open, Phase 5 |

The fixes were re-checked by the author's script, not by a second fresh walkthrough. The owner's own try of the prototype is the remaining check.

### 9.11 As built (Phase 6, 16 Dec)

The screens follow 9.4 to 9.7. What differs from the plan, and why:

| Plan | Built | Why |
| --- | --- | --- |
| "Collection · private" as a line above a collection's title | "Collection · N kalaam · Private, on this phone" on the meta line under the title | No label above a heading (DESIGN.md) |
| Occasion card: "Reciting at a Milad?" | "Reciting at a gathering?" | The card shows on every occasion page, Urs and Ramzan included |
| Only Save or Skip leave the first-open page | Also true of Esc, Back, and the brand link: each counts as Skip. The footer keeps its credits and loses its three links there | The credits rule (CLAUDE.md), and a reader must never be stuck |
| Order controls always on | An "Edit and reorder" button shows them, with Rename and Delete | A reciter reading the list at a mehfil should not remove a kalaam with a stray tap |
| Reports tab: the Contact column goes | Name, Phone, Email and Reader id take its place before Status; an existing tab is widened in place, and its old rows keep their contact text under Name | Rows already in the Sheet stay readable |
| Report only checks on the phone | The script also refuses a report with no reader | "Traced back in the Sheet" must hold for anything sent around the site |

Sent to the Sheet (`reader.js` `readerRow`, `scripts/report-sheet.gs`): a Readers row `{ kind: 'reader', rid, name, phone, email, via, again }`, a delete request `{ kind: 'reader', rid, remove: true }`, and a report with `rid`, `name`, `phone`, `email` added. A reply can't be read from a static site, so a request that leaves the phone counts as sent; one that fails is retried on the next open or when the connection returns.

**Next in this collection (9.9 item 2): decided yes by the owner at the Phase 6 gate, and built.** A kalaam opened from a collection page records the collection in its history entry. At its end, above Previous and Next, a line names the collection and the place in it ("2 of 5"); Previous and Next follow the collection's order. Each step replaces the kalaam in history, so one Back returns to the collection however many were stepped through. The tab bar keeps Collections lit. Opened any other way, the same kalaam keeps the book's Previous and Next.

**Owner decisions at the Phase 6 gate (16 Dec):** gate approved; the PRODUCT.md, About and Features wording kept ("no ads, no account and no password… asked once and skippable"); the Sheet script deployed (version 3 of the same web app: Readers tab, reader columns on Reports; one labelled test reader and one test report were sent to prove it, for the owner to delete).

Still open: 9.9 items 3 to 5 (ticket T22), the real-phone keyboard check (T20), and the editor's routine for the Readers tab (T23).
