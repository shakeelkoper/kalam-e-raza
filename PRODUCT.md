# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

All four groups below were confirmed as audiences, in this order of priority:

1. **Naat khwans.** Reciters look up the exact words of a kalaam before or during a mehfil, Milad or Urs. They are usually on a phone, often in a hurry, sometimes in a dim room.
2. **Devotees.** People who love this kalaam but cannot read Urdu script. They read it in Roman Urdu and want to understand what the words mean.
3. **Students and learners.** People studying the poetry: meanings, subjects and themes, which poet wrote what, and where a kalaam sits in the book.
4. **Diaspora families.** Families abroad passing the kalaam on to children who speak Urdu but do not read it.

## Product Purpose

Kalam-e-Raza is a reader for the na'at, manqabat, munajat and salaam of Ala Hazrat Imam Ahmad Raza Khan and the poets who follow him, in Roman Urdu. It exists so that someone who cannot read Urdu script can find a kalaam, recite it correctly and understand it. Success means a reader finds the kalaam they had in mind within seconds and never has to leave the page to learn what a word means.

## Positioning

These three together, which neighbouring sites (Rekhta, naat-hindi.com, Dawat-e-Islami) do not offer:

- **Tap any word for its meaning.** Hard words in the Roman text explain themselves in place, while reading.
- **Find by memory or occasion.** A kalaam can be found from a half-remembered or misspelled line, an English word for its meaning, a subject (Hamd, Naat, Manqabat, Munajat, Salam, Nasheed) or a theme or occasion (Milad, Me'raj, Urs, Ramzan, Ghaus-e-Azam).
- **Faithful to the book.** The Hadaiq-e-Bakhshish text and its volume, kalaam and page numbers follow a published transliteration. Reciters' medleys and repeated refrains are left out. Every subject label records its source.

## Operating Context

- Readers mostly use phones, at gatherings and at home. Many are on slow or metered mobile data.
- Kalaam are shared by link: each kalaam and each couplet has its own URL (`#k-<id>`, `#k-<id>-s<n>`).
- Readers say the words aloud from the screen, so line breaks, couplet numbering and readable type matter more than ornament.

## Capabilities and Constraints

**Content**
- 307 kalaam by 7 poets:
  - Hadaiq-e-Bakhshish volumes 1 and 2 by Ala Hazrat
  - Maulana Hasan Raza Khan
  - Mufti-e-Azam Hind Mustafa Raza Khan
  - Tajush Shariah Akhtar Raza Khan
  - Maulana Ilyas Attar Qadri
  - Owais Raza Qadri
  - Pir Naseeruddin Naseer
- All text is in Roman Urdu. Subject names also have Hindi labels.

**Features**
- Tap a word to see its meaning.
- Browse by subject and theme.
- Search tolerates misspellings, filters by poet and theme, and accepts English words for meanings.
- "Sher of the day" on the home page.
- Copy a couplet.
- Favourite couplets and kalaam, stored only in the browser.
- Collections: a reader's own titled lists of kalaam, in their order, one for each gathering. Private, stored only in the browser.
- Report a problem with a kalaam or a couplet to the site's editor.

**Constraints**
- **Static site.** React and Vite with no server or database, deployed to GitHub Pages by GitHub Actions. All search runs in the browser from one `data.json`. The one thing the site writes anywhere is a row in the editor's Google Sheet: a reader's report, or a reader's details.
- **Free, with no ads, no account and no password.** Reading needs nothing. A name and a phone number or email, asked once and skippable, open Report a problem and Collections. They go to the site's editor and to no one else, and the reader can change or remove them. A shared link to a kalaam or couplet is never behind the question. No tracking beyond basic hosting. Favourites and collections stay on the device.
- **Works on slow, low-data connections.** After one visit every kalaam opens offline (`public/sw.js`: built files cache-first; the page and `data.json` network-first with a 4-second fallback).
- **Terms.** "Kalaam" is the unit, and a couplet is a "sher". The six subjects are Hamd, Naat, Manqabat, Munajat (Munajaat), Salam (Salaam) and Nasheed. Themes are the topics within them.
- **Undecided.** Urdu (Nastaliq) or Hindi (Devanagari) text alongside the Roman has not been chosen as a requirement.

## Brand Commitments

- **Name.** Kalam-e-Raza. The tagline in the header is "Ala Hazrat & other poets · Roman Urdu".
- **Voice.** Respectful, plain and exact. Use honorifics (ﷺ, Ala Hazrat, Hazrat), not casual language.
- **Credits.** Each collection keeps its source credit in the footer.
  - Hadaiq-e-Bakhshish: the Durban transliteration by Muhammad Afthab Cassim Qaadiri Razvi Noori.
  - Collections gathered from naat-hindi.com: credited to that site.
  - Word meanings shortened from Rekhta Dictionary: credited and linked to the full entry.

## Evidence on Hand

**Real content**
- `public/data.json`, built by `scripts/build_data.py`.
- Source texts in `scripts/*_poems.json`.
- The dictionary: `scripts/dict.txt` (hand-written) and `scripts/rekhta_dict.txt`, with 569 words in all (146 of them shortened from Rekhta).
- Subject sources in `scripts/genres.txt`: 275 kalaam labelled by naat-hindi.com, Dawat-e-Islami or musjidulhaq.com, and 32 judged from the text and marked "inferred".

**Not on hand: do not invent**
- Scholar endorsements, reviewer names, usage numbers, testimonials and audio recitations.
- Theme tags and many word meanings are still drafts awaiting review by a knowledgeable person.

## Product Principles

1. **The words come first.** Every screen serves reading or reciting the text correctly. Nothing competes with the verse.
2. **Understanding is in reach, never in the way.** Meanings, subjects and themes are one tap away and never interrupt the reading.
3. **Find it the way people remember it.** Support a misspelled line, an occasion or a meaning. An exact title is not required.
4. **Honest about certainty.** Drafts, inferences and sourced facts are labelled as what they are. The text stays faithful to its source.
5. **Light and free.** Fast on a cheap phone over slow data, with no account, no ads and nothing to pay.

## Accessibility & Inclusion

- No formal standard has been set yet. Readers include older reciters in dim rooms, so text size and contrast matter.
- Readers who don't read Urdu script are the core audience. Roman spelling must stay consistent, and search must tolerate spelling variants.
