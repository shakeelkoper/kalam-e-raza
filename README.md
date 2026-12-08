# Kalam-e-Raza

A mobile-first, Rekhta-style reader for Ala Hazrat's Hadaiq-e-Bakhshish in Roman Urdu.
Static React app: no server, no database, no paid AI. All search runs in the browser.

## Run it
    npm install
    npm run dev        # open the local address it prints
    npm run build      # static site in dist/, upload to Cloudflare Pages or GitHub Pages

## Content pipeline (scripts/)
1. `pdftotext -layout hadaiqe-bakshish.pdf hb.txt`
2. `python3 parse.py`  → poems.json (98 kalaam, Roman Urdu only; English translation skipped)
3. Edit `dict.txt` (one word per line: headword|variants|origin|meaning; meaning)
4. `python3 build_data.py` → public/data.json (poems + draft theme tags + dictionary)

Theme tags come from keyword rules in build_data.py and word meanings in dict.txt are drafts:
both need review by a knowledgeable person before the site goes public.
