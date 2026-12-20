# References

Checked 13 Dec 2026 at phone width (390px).

The Awwwards MCP shortlist found no reading or poetry sites. It returned an AI-font site, a law office and similar, and its browser probes failed because Playwright is not installed. These references come from reading products instead.

## 1. Quran.com (https://quran.com/1)

**Take:**
- **A view toggle.** "Verse by Verse" and "Reading" give one text two reading modes. That fits naat khwans (a whole kalaam to recite from) as well as learners (couplet by couplet with tools).
- **Word-by-word meaning** as a proven, expected pattern.
- **One action row per verse.** Each verse has its number, bookmark, copy and share in a single row.

**Avoid:**
- The promo banner, the sign-in button and the email-capture pop-up over the text.

## 2. Rekhta (https://www.rekhta.org/ghazals/hazaaron-khvaahishen-aisii-ki-har-khvaahish-pe-dam-nikle-mirza-ghalib-ghazals?lang=en)

This is the closest neighbour: Roman Urdu poetry with tap-for-meaning.

**Take:**
- **Lines justified to the column.** Each misra is spread across the full width, so both lines of a sher read as a pair.
- **A one-time hint.** "Click on any word to get its meaning" teaches the core interaction.
- **A bottom action bar** within thumb reach.

**Avoid:**
- Event banners, the "Get App" and "Donate" buttons crowding the header, and a menu of 5 sections above the text.

## Observed in Kalam-e-Raza (for later phases)

- **Orphaned words.** At 390px, misre wrap and often leave one word ("Tera") alone on a hanging-indented line. Phase 4 typography should fix this, for example with a smaller phone verse size, balanced wraps or a justified line.
- **Repeated tags.** Each couplet's footer repeats the same theme tag ("Generosity and mercy") on every sher, which adds noise.

---

# Motion references for finding a kalaam quickly (15 Dec 2026, /ask-ui-workflow)

Brief: motion for the mobile-first web Library flow (Sections drawer → section → list → kalaam), for the reader whose job is to find a kalaam quickly. Sources chosen: Details, 60fps, Design Spells, Spotted in Prod. All three below come from 60fps's written motion breakdowns (free tier, read in the browser). These are iOS recordings, so they set the intent; durations come from our own tokens (`--dur-state` 200ms, `--dur-sheet` 280ms), and nothing here licenses springy overshoot.

## 1. Circle: menu dropdown morph (https://60fps.design/shots/circle-menu-dropdown-morph-interaction)

Found via 60fps, Menu filter. A topic pill in the category bar grows into a floating menu card, and its items stagger in with a small fade and scale. Dismissing reverses the path.

**Take:**
- **The menu grows from the control that opened it.** Our Sections drawer should visibly come from the Sections button's side, and the current section's row should be the first thing the eye lands on.
- **Items arrive in a short stagger** after the container, not with it. The drawer's four section rows, then the theme groups, at the 30ms step the Library lists already use.

**Avoid:**
- A floating, centred card. A drawer at the edge keeps the page readable behind it.
- Spring overshoot. Ours is a reading app, so it settles with `--ease`.

## 2. Peaks: card scale morph (https://60fps.design/shots/peaks-card-scale-morph-interaction)

Found via 60fps, Shared Element filter. A full-screen detail view scales down into its grid card, while the surrounding cards and the bottom navigation fade and settle.

**Take:**
- **A shared element between a tile and its page.** Tapping a Subject or Occasion tile carries its title into the page heading, using the View Transitions API (`view-transition-name` on the tile title and the h1). It falls back to the current instant change where the API is missing.
- **Everything else only fades.** Only the one shared piece moves, so the reader's eye follows the thing they tapped.

**Avoid:**
- Animating graphs or several elements at once, and long morphs. Keep the whole change within `--dur-sheet`.

## 3. Plasma: card into bottom sheet (https://60fps.design/shots/plasma-duo-style-bottom-sheet-open-interaction)

Found via 60fps, Shared Element filter. An offer card expands into a full bottom sheet while the background dims.

**Take:**
- **Dim the page as the layer arrives**, timed with it. Our drawer and meaning-sheet scrims should fade in over the same duration as the layer slides, so the two read as one motion.

**Avoid:**
- Background blur. It is costly on slow phones, and PRODUCT.md asks for the site to stay light and fast.
- Forcing a dark sheet; the sheet follows the reader's theme.

## Leads not yet usable

- **Design Spells.** "Smooth transitions when browsing looks on Doji" (https://designspells.com/spells/smooth-transitions-when-browsing-looks-on-doji) and "Profile menu open animation in Transit" (https://designspells.com/spells/profile-menu-open-animation-in-transit) fit list-to-detail and menu opening, but the pages only have a title and video. Watch them before taking anything.
- **Spotted in Prod.** The clips are untitled videos tagged by system area, with no text search an agent can use, so nothing usable came from it for this brief.
- **Details.** The MCP was added on 15 Dec (`claude mcp add details …`). Once the owner signs in (`/mcp` → Details → Authenticate), search it for web drawer and page-transition references in the next session.

---

# References for asking details late and locking a feature (16 Dec 2026, Phase 3 reopened)

Brief: an optional details step (name, phone or email) shown late; a feature that is visibly locked until then, with hints that don't nag; and a save-to-collection pattern. Read by fetch on 16 Dec. Mobbin and Details are not connected, so these are articles and help pages, not screen libraries.

## 1. NN/g, "Login Walls Stop Users in Their Tracks" (https://www.nngroup.com/articles/login-walls/)

**Take:**
- **Value first, ask at the moment of commitment.** Login walls "don't belong in the initial experience"; in their example, "only later, when the user has decided to hire contractors or post a job, is login required". Our gates sit at Report and at Collections, and a shared verse is never gated.
- **Keep a guest path.** Reading, search, Fav and Recite work for everyone, as guest checkout does.

**Avoid:**
- Tours and previews in place of the real thing: "better than nothing, but far from ideal". Our locked page shows the reader's own Fav kalaam, not a tour.

## 2. Duolingo's delayed sign-up, as described by Appcues (https://goodux.appcues.com/blog/duolingo-user-onboarding)

**Take:**
- **Sign-up stays optional and comes late**: onboarding "ends with optional account creation", postponed "for as long as possible".
- **Prompts tied to use**: "As users complete lessons, they are given periodic prompts to create an account. Signup is optional, but becomes increasingly compelling over time". Our hint cards appear when the reader has kept 3 kalaam, or is on an occasion page.
- **Some features stay off-limits** to unregistered users (leaderboards there, Collections here).

**Avoid:**
- Prompts that return after being declined. Ours are dismissed for good; the article doesn't say how Duolingo's skip is worded, so nothing is taken from it on that.

## 3. YouTube, "Create and manage playlists" (https://support.google.com/youtube/answer/57792)

**Take:**
- **Add from the item itself**: on the watch page, Save, then "Select a playlist such as Watch Later, or a playlist you've already created".
- **Create new inside the same sheet**: "Create new playlist", then "Enter a name for the playlist", then Create. Our Add to collection sheet has the list and a title field with Create and add.
- **A confirmation at the bottom of the screen** names the playlist. Ours is a toast: "Added to “…”".

**Avoid:**
- A privacy choice. Every collection here is private, on the phone, so there is nothing to choose.

## 4. Spotify, "Create playlists" (https://support.spotify.com/us/article/create-playlists/)

**Take:**
- **Name, then Create**: "Name your playlist, and tap Create". One field, one button.

**Avoid:**
- Separating "create" from "add": its add flow ("Add to Playlist", "Select a playlist", Done) shows no inline create. YouTube's single sheet is shorter.

## Leads that gave nothing

- **Design Spells** front page: no spell about a locked feature or an unlock moment was listed. Look again in Phase 7 for the unlock animation.
- **Quran.com collections** (https://quran.com/collections/all): the fetch showed only navigation and a Sign in link, so its signed-out wording couldn't be read.
- **Page Flows, Duolingo onboarding**: the screen list sits behind its own sign-up, so the step where Duolingo asks couldn't be confirmed.
