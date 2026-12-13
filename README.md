# Kalam-e-Raza

A mobile-first reader for na'at and kalaam in Roman Urdu: Ala Hazrat's Hadaiq-e-Bakhshish and six later poets of the same tradition.
Tap an underlined word for its meaning, find a kalaam by a line you remember, and recite with the screen kept awake.
Static React app: no server, no database, no paid AI. All search runs in the browser.

## Run it
    npm install
    npm run dev        # open the local address it prints
    npm run build      # static site in dist/; pushing to main deploys it to GitHub Pages
    npm run test:e2e   # end-to-end journeys (first time: npx playwright install chromium)

Start with `CLAUDE.md` (architecture and rules), `PRODUCT.md` (who it is for) and `DESIGN.md` (the visual system).

## Content pipeline (scripts/)
1. `pdftotext -layout hadaiqe-bakshish.pdf hb.txt`
2. `python3 parse.py`  → poems.json (Hadaiq-e-Bakhshish, Roman Urdu only; English translation skipped)
   The six other poets come from naat-hindi.com via `scrape_naat_hindi.py` and `hasan_parse.py`; see `CLAUDE.md`.
3. Edit `dict.txt` (one word per line: headword|variants|origin|meaning; meaning)
4. `python3 build_data.py` → public/data.json (poems + draft theme tags + dictionary)

Theme tags (keyword rules and hand tags in subjects.py), inferred subjects in genres.txt and many word meanings are drafts:
both need review by a knowledgeable person before the site goes public.
