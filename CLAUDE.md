# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Kalam-e-Raza is a mobile-first, static React reader for na'at and kalaam in Roman Urdu. It covers Ala Hazrat's Hadaiq-e-Bakhshish and six later poets of the same tradition. There is no server and no database, and all search runs in the browser. Product facts and audiences are in `PRODUCT.md`, and the visual system (tokens, rules, components) is in `DESIGN.md`. Read both before UI work.

## Commands

```bash
npm install
npm run dev          # Vite dev server
npm run build        # static site in dist/
npm run test:e2e     # Playwright: builds, serves like Pages, runs one journey per top job at phone and desktop size
cd scripts && python3 build_data.py   # rebuild public/data.json after any content change
```

There is no linter. `tests/e2e/` holds one Playwright journey per top job (J1 Recite, J2 Understand, J3 Choose; see `.ui-workflow/research.md`). Run them after any UI change, then look at the change in the dev server at 390px and 1280px, in light and dark. First time only: `npx playwright install chromium`. A screen that isn't part of a top job gets its own spec named after its route (e.g. `about.spec.js`). CI does not run them yet. `.tours/new-joiner-kalam-e-raza.tour` is a CodeTour walkthrough of the code.

Pushing to `main` deploys. `.github/workflows/deploy.yml` runs `npm ci && npm run build` and publishes `dist/` to GitHub Pages. The build reads the repo variable `REPORT_URL` as `VITE_REPORT_URL`: the Google Apps Script web app that appends reader reports (the Reports tab) and reader details (the Readers tab) to the editor's Google Sheet. `scripts/report-sheet.gs` has the setup; it is the site's only write path, and after editing it the web app needs a new deployment version. Unset, the Report controls don't show and details stay on the device. The e2e build uses a fake URL that the tests answer (`catchSheet` in `tests/e2e/helpers.js`), and the tests refuse the real Apps Script host. `.env.local` (ignored) may hold the real URL for the dev server: details or reports sent from there reach the real Sheet. CI does **not** run the Python pipeline, so `public/data.json` must be rebuilt locally and committed.

## Architecture

### Two halves joined by one file

- **`scripts/` (Python, offline).** Turns source texts into `public/data.json`.
- **`src/` (React).** Fetches `./data.json` once at start-up and builds everything in memory with `buildDb()` in `App.jsx`: the search index (MiniSearch over every couplet), the subject and theme indexes, and the lookup maps.

`data.json` holds `collections`, `poems` (each with stanzas `s[].l` lines and `s[].t` couplet theme tags, plus `sub` subjects, `ht` hand-tagged themes and `th` display themes), `themes`, `subjects`, `dict` (word meanings, with an optional Rekhta slug `r`) and `idx` (normalised word to dict id).

### Spelling normalisation is duplicated and must stay identical

`norm()` exists twice: in `scripts/build_data.py` and in `src/norm.js`. The dictionary index is built with the Python one and looked up with the JS one. If the rules differ, word meanings and search silently stop matching. Change both together.

### The UI is a single file

`src/App.jsx` holds every view. Routing is hash-based (`#k-<poem id>`, `#k-<id>-s<n>` for one couplet, `#theme-…`, `#subject-…`, `#poet-…`, `#search`, `#fav`, `#about`, `#features`, `#details`, `#collections`, `#collection-<id>`, and the Library sections `#poets`, `#subjects`, `#occasions`, `#themes`). Navigation is a bottom tab bar on phones and top-bar links on wide screens (Home, Library, Search, Fav, Collections); each history entry records where it came from so Back can name its target (see `.ui-workflow/ia.md` §8). Links to kalaam and couplets are shared publicly, so keep these routes stable. The `ALIAS` map in `App.jsx` redirects old theme and subject ids, so add to it when renaming one. Everything the app remembers lives in `localStorage` under versioned keys: favourites `kalam-e-raza.fav.v1`, recent reading `kalam-e-raza.recent.v1` (the last 6 kalaam and couplet; Home shows 5), text size `kalam-e-raza.size.v1`, recent searches `kalam-e-raza.searches.v1`, theme `kalam-e-raza.theme.v1` (applied before first paint by `window.krTheme` in `index.html`; Auto removes the key), the reader's details `kalam-e-raza.reader.v1`, collections `kalam-e-raza.collections.v1` and dismissed hints `kalam-e-raza.hints.v1`. Bump the version when a stored shape changes. A new route is wired in four places in `App.jsx`: `tabOf` (which tab it lights; a page belongs to the tab it is reached from), `upOf` (its parent, which gives it Back), `routeName` (title, Back label and bar title) and the view chain in `App`. All styles are in `src/styles.css`, as CSS custom properties using `light-dark()` for both themes.

### Reader details, the Report gate and Collections

`src/reader.js` holds the rules, with no React: the checks on a name and a phone or email, the three storage shapes, the collection changes, which hint card a place may show, and the rows sent to the Sheet. `.ui-workflow/ia.md` §9 is the spec. A reader is New (never asked), Skipped or Known. New readers see the details page once, in place of the first page that is not a kalaam; a shared kalaam or couplet link is never behind it. Known opens Report a problem and Collections. Saving unlocks at once on the device, and the details are sent to the Sheet in the background and retried on the next open (`useReaderStore` in `App.jsx`). Collections never leave the device. Nothing can be verified without a server, so the checks are on format only. In e2e tests `open()` starts as a Skipped reader unless told otherwise, so the first-open page is out of the way.

### Content pipeline (`scripts/`, run from inside `scripts/`)

**Sources**
- **Hadaiq-e-Bakhshish** (collection `hb`, ids like `1-23` for volume and kalaam):
  1. `pdftotext -layout hadaiqe-bakshish.pdf hb.txt`
  2. `parse.py` writes `poems.json`.
- **Six other poets** (collections `hr`, `mr`, `ia`, `or`, `nn`, `ak`; ids like `ia-12`), all from naat-hindi.com:
  1. `scrape_naat_hindi.py "<label>" > <poet>/bN.txt` reads the site's Blogger feed. robots.txt allows `/feeds`, not `/search`.
  2. Hand-clean the batches. The script's comment lists what to remove.
  3. `hasan_parse.py` converts every poet in its `SOURCES` list to the site's Roman spelling and writes `<poet>_poems.json`. Despite its name, it handles all six poets.

**Subjects and themes** (`subjects.py`, imported by `build_data.py`)
- **Subjects** are the six genres: Hamd, Naat, Manqabat, Munajat, Salam and Nasheed.
- **Themes** are everything else. A theme can be:
  - tagged by hand on a whole kalaam (the `A_*` dicts, keyed by poem id or by `src_i` in the poet's JSON), or
  - matched by keyword on single couplets (the last field of each `THEMES` line), or both.
- `classify()` maps the hand tags to themes and subjects.
- **`scripts/genres.txt` sets each kalaam's subject and overrides the tags.** One line per kalaam: `id|subjects|source url|what the source says`. Most lines cite a naat-hindi.com or Dawat-e-Islami label. Lines marked `inferred` had no source. Edit this file to change a subject.

**Dictionary**
- `dict.txt` is written by hand, one entry per line: `headword|variants|origin|meaning; meaning`. It wins over everything else.
- `rekhta_lookup.py` queries rekhtadictionary.com for uncovered words at under 2 requests a second and caches results in `rekhta_cache.json`.
- `rekhta_dict.py` turns the cache into `rekhta_dict.txt`, which has a fifth field: the Rekhta slug. Per-word picks go in `rekhta_pick.txt`.
- `rekhta_dict.py review` lists every meaning for checking by eye.

## Content rules

- **Drafts are labelled.** Theme tags, inferred subjects and many word meanings are drafts awaiting scholarly review. The UI shows a draft note and must keep doing so. Never present a draft or an inference as sourced.
- **Credits stay in the footer.** Each collection keeps its source credit there. Rekhta-sourced meanings link back to their Rekhta entry.
- **Keep the transliteration faithful.** Reciters' medleys and repeated refrains are left out of the text on purpose. Don't "fix" the Roman spelling of the verse by hand; spelling comes from the source plus `hasan_parse.py`.

## UI workflow

`.ui-workflow/STATE.md` tracks a gated, phase-by-phase design process run with the `/ui-workflow` skill. Phase 1 (Setup) has passed, and **awwwards** is the chosen style director. Check STATE.md before design work, and don't skip a phase gate.
