# UX research: Kalam-e-Raza

Phase 2 of the UI workflow, 13 Dec 2026.

**Status: proto-research.** No readers have been interviewed yet. The jobs, assumptions and hypotheses below come from PRODUCT.md, the product as built, and the neighbouring sites checked in Phase 1. Section 6 is the interview script that turns them into evidence. Until then, treat every line here as a bet.

## 1. Jobs readers hire the product for

Each job is stated without naming the product. "Dimensions" are functional / emotional / social.

### J1. Recite it right (primary)

**When** I am about to recite a kalaam at a mehfil, Milad or Urs and only half-remember it, **I want** the exact words in front of me, quickly and readable, **so I can** recite without stumbling or getting a line wrong.

- **Functional:** find the kalaam from a remembered line and read it from a phone held at arm's length.
- **Emotional:** confidence, and adab towards the words of Ala Hazrat.
- **Social:** to be seen as a reciter who knows the kalaam, not one who mumbles or misquotes in front of the gathering.

### J2. Understand what I am saying

**When** a verse moves me but I don't know what a word means, **I want** its meaning right there, **so I can** feel what the poet meant and not just sound the words.

- **Functional:** the meaning of one word in place, without leaving the verse.
- **Emotional:** closeness to the meaning, not reciting blind.
- **Social:** being able to explain a verse to family or a younger reciter.

### J3. Choose for the occasion

**When** an occasion is coming (Milad, Me'raj, Muharram, Ramzan, Urs, Gyarhween), **I want** to find kalaam that fit it, **so I can** prepare a programme that suits the day.

- **Functional:** browse by occasion or subject, and see the opening lines to recognise each.
- **Emotional:** to be ready ahead of time instead of improvising.
- **Social:** choosing what the gathering expects and respects.

### J4. Pass it on (secondary)

**When** teaching children who speak Urdu but cannot read its script, **I want** text they can read and meanings they can follow, **so they can** learn the kalaam themselves.

### J5. Study and cite (secondary)

**When** studying or discussing the poetry, **I want** to know which poet wrote a kalaam and where it sits in the book, **so I can** cite it accurately.

### Competition, including non-consumption

| Alternative hired for these jobs | Jobs | Seen on |
| --- | --- | --- |
| Memory alone, or asking another reciter at the gathering | J1 | (assumed; confirm in interviews) |
| YouTube or WhatsApp recitations, learning by ear | J1, J4 | (assumed; confirm in interviews) |
| Lyrics forwarded as WhatsApp images or PDFs | J1, J3 | (assumed; confirm in interviews) |
| Printed Hadaiq-e-Bakhshish or booklets in Urdu script | J1, J5 | The Durban transliteration this site uses |
| naat-hindi.com | J1, J3 | Hindi and Roman lyrics with genre and occasion labels, read via its feeds |
| Dawat-e-Islami site and media library | J1, J3 | Recordings with a Category field (Naat, Manqabat, Others), checked this session |
| Rekhta | J2 | Tap-for-meaning on Roman Urdu, plus banners and app prompts (Phase 1 screenshot) |

### Forces of progress

- **Push** (away from the old way): cluttered lyrics sites; spellings that differ from site to site; Urdu script many readers cannot read; lines remembered wrongly.
- **Pull** (towards this): find by a misspelled line or an occasion; meanings in place; one consistent Roman spelling; no ads.
- **Anxiety:** "Is this text correct?" The visible draft labels may increase this. Also: "Will it load at the venue?"
- **Habit:** WhatsApp images, YouTube, the printed book, a friend's memory.

**Big Hire vs Little Hire.** The Big Hire is the first visit from a shared link. The Little Hire is opening it again at the next gathering, often on poor signal. The Little Hire decides whether the site is kept.

## 2. Opportunity tree

**Outcome:** a reader gets the kalaam they had in mind, readable and understood, within seconds, at the moment they need it.

| Opportunity | Jobs | Already built | Gap |
| --- | --- | --- | --- |
| Find it from a half-remembered line | J1 | Spelling-tolerant search and title match | Unknown how people actually type a remembered line |
| Read it while reciting | J1 | Large italic verse, one column | Lines wrap with orphaned words on phones; no reciting or reading view |
| Understand a word without leaving the verse | J2, J4 | Tap a word, bottom sheet | Discoverability unknown; Rekhta meanings unreviewed, some wrong (e.g. "sar") |
| Trust the text | J1, J5 | Book page numbers, source credits | Draft labels could undermine trust; no visible "reviewed by" |
| Use it with no signal | J1 | None | No offline support |
| Prepare for an occasion | J3 | Subjects and themes | Occasions are mixed into 38 themes |
| Pass it on to children | J4 | Meanings, Roman text | Unknown whether children can use it |

## 3. Assumptions, ranked

Ranked by risk (how bad if wrong) times uncertainty (how little we know).

| # | Assumption | Risk | Uncertainty | Test |
| --- | --- | --- | --- | --- |
| A1 | **Readers discover tap-for-meaning without being told.** The dotted underline is read as "tap me". | High | High | H2 |
| A2 | Reciters read from the phone during or right before reciting, so arm's-length readability in dim light matters most. | High | High | H3, interview Q2 |
| A3 | Readers find a kalaam by typing a remembered line, often misspelled, more than by browsing. | High | Medium | H1, interview Q3 |
| A4 | Readers trust the text enough to recite from it in public. | High | High | H5, interview Q6 |
| A5 | Signal at venues is poor enough that offline reading matters. | Medium | High | H6, interview Q4 |
| A6 | Occasion is how people plan what to recite. | Medium | Medium | H4, interview Q5 |
| A7 | The site's Roman spelling is readable to people used to other spellings. | Medium | Medium | H1, H3 |

**Riskiest: A1.** If readers never find the meanings, the product's main reason to exist (PRODUCT.md, Positioning) is invisible. It is tested by H2.

## 4. Hypotheses and success measures

PRODUCT.md rules out tracking, so every measure comes from a moderated session with 5 people or from a lab measurement, not analytics. Success criteria are fixed before testing.

| # | Hypothesis | Test | Validated if | Invalidated if |
| --- | --- | --- | --- | --- |
| H1 | We believe a reciter will reach the right kalaam within 20 seconds of hearing one line, if search tolerates their spelling. | Read a line aloud; they find the kalaam on their own phone | 4 of 5 open the right kalaam in 20 s or less, unhelped | 2 or fewer do |
| H2 | We believe readers will find word meanings unaided, if meaning words carry a visible underline. | Open a kalaam and say "read it as you normally would"; no mention of meanings | 4 of 5 tap a word within 60 s | 2 or fewer: add a one-time hint, as Rekhta does, and retest |
| H3 | We believe a reciter can recite a whole kalaam from the phone at arm's length, if the verse is large, unbroken and uncluttered. | Recite 5 couplets aloud from the phone, at arm's length, in a dim room | 4 of 5 finish without zooming, losing their place or misreading a word | 2 or fewer: build a reading view (Quran.com pattern) |
| H4 | We believe someone preparing a Milad programme can pick 3 suitable kalaam quickly, if occasions are browsable. | "Pick three kalaam for a Milad" from the home page | 4 of 5 do it in under 2 minutes | 2 or fewer: separate occasions from other themes in Phase 3 |
| H5 | We believe readers will recite from this text in public, if its source and page are visible. | Interview Q6, plus after the session: "show me how you'd check this is right" | 4 of 5 point to the source or page line unprompted | Most say they'd check elsewhere: rethink how trust is shown |
| H6 | We believe a returning reader can open a kalaam with no signal, once offline caching exists. | Lab: second visit with the network set to Offline, then Slow 3G | Kalaam text visible within 3 s on Slow 3G, and offline after one visit | Text not shown offline: needs a service worker (Phase 6) |

## 5. Phase 1 findings carried forward

- **Orphaned words.** At 390px, misre wrap and leave single words on their own line. This bears on H3, and Phase 4 typography owns the fix.
- **Repeated tags.** The same theme tag repeats under every couplet. Phase 3 and Phase 5 own this.
- **Wrong meanings.** Some Rekhta meanings are wrong for common words. This bears on J2 and H2. Fix via `scripts/rekhta_pick.txt` after review (`scripts/content_review.md`).

## 6. Interview script (Mom Test)

**Who:** 5 people. Aim for 3 naat khwans who recite at gatherings, 1 devotee who reads but does not recite, and 1 parent teaching children. Ask through your own masjid, family and mehfil contacts.
**How:** 15 minutes, in person or on a call, framed as "I'm trying to understand how reciters prepare", not "test my site". Write notes straight after. Separate what they **did** from what they **think**.

**Rules while asking:**

- Ask about the last time something happened, never "would you".
- Don't mention the site until the end.
- Let them talk.

1. "Tell me about the last mehfil or Milad where you recited. What did you recite, and how did you choose it?"
2. "Just before you recited, did you look at the words anywhere? What exactly? Where were you holding it?" *(A2)*
3. "Think of the last time you couldn't remember a kalaam. What did you do to find it? What did you type, and where?" *(A3)*
4. "At that last gathering, did your phone have signal? Has a page ever failed to load when you needed it?" *(A5)*
5. "For the next occasion coming up, how will you decide what to recite?" *(A6)*
6. "Have you ever found the words of a kalaam that turned out to be wrong? What happened? How do you know a text is right?" *(A4)*
7. "When did you last come across a word in a kalaam you didn't understand? What did you do about it?" *(A1, J2)*
8. *(Parents only)* "How are your children learning kalaam now? What's the hardest part?" *(J4)*

**Then, and only then:** "I've been building something for this. Would you try it while preparing for your next gathering and send me a voice note on what happened?" The commitment asked for is their time. Also ask: "Who else recites that I should talk to?"

**After each conversation:** note who, the date, the facts (what they did), quotes, whether they committed, and which assumption moved. After 5 conversations, re-rank section 3.

## 7. Interview log

### Interview 1 (13 Dec 2026)

**Notes as given:**

| Question | Answer |
| --- | --- |
| Q1. How they choose what to recite | "It depends on how the situation is, who are the listeners, also kalam which is known by those people; for young people, like trending." |
| Q2. Whether they look at the words while reciting | "Yes, see and read." |
| Q3. How they find a kalaam | "Google, hard copy, naat collection." |
| Alternatives | "Naat collection app: one good thing, it is a combination of everything; one bad thing, it is only in Urdu." |
| Request | "Add a feature for font size increase and decrease. Better readability is the highest priority." |

**Facts:**

- Reads the words from a screen or copy while reciting.
- Finds kalaam through Google, printed copies and a naat collection app.
- Chooses by audience and by what that audience already knows. For young people, what is trending.

**What moved:**

- **A2 (they read from the phone while reciting): supported.** "Yes, see and read", together with "readability is the highest priority". Arm's-length readability (H3) moves up.
- **A6 (occasion drives the choice): weakened.** The audience and familiarity come first: *which kalaam these listeners know*. The occasion was not mentioned. This gives J3 a new criterion: "well known" or "popular with young listeners". The site has no popularity data and PRODUCT.md rules out tracking, so any "well-known" list needs a real source, such as a curated list from reciters. It must not be invented.
- **Competition confirmed.** Google, printed copies and a naat collection app. The app's strength is having everything in one place, and its weakness is Urdu script only. That confirms the Pull of one combined collection in Roman Urdu (PRODUCT.md, Positioning).
- **New request: text size control.** The need underneath it is readability at the moment of reciting (J1), not the control itself. Add H7.

### New hypothesis

| # | Hypothesis | Test | Validated if | Invalidated if |
| --- | --- | --- | --- | --- |
| H7 | We believe a reciter can set the verse to a size they can read at arm's length, and keep it there, if the kalaam page has a text size control that remembers the choice. | During H3, ask them to make the text easier to read, then reopen another kalaam | 4 of 5 find the control within 15 s, and the size holds on the next kalaam | 2 or fewer find it: move it to where they look first, such as the top bar |

### Re-ranked priorities after interview 1

1. **Readability while reciting (A2, H3, H7).** Verse size, the orphaned-word wraps, and a remembered text size control.
2. Tap-for-meaning discoverability (A1, H2). Still untested, and still the riskiest assumption.
3. Find by a remembered line (A3, H1).
4. Choosing by audience and familiarity (A6, revised), over occasion alone.

4 interviews to go. Readability is one person's priority so far. Check whether the others say the same.

## 8. What would change the plan

- **If most reciters say they don't look at a phone while reciting** (A2 false), the reading view matters less. Search and preparation (J3) would lead instead.
- **If readers say they'd never trust an online text** (A4 false), showing the source and a review status becomes the main design problem, ahead of visual polish.
