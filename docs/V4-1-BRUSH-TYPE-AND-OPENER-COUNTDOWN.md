# V4 step 1: brush headline style + opener countdown (paste into Antigravity)

References: `public/assets/reference/brush-title-reference.png` (the headline style), `countdown-tiles-reference.png` (the countdown tiles), `brush-type-test.png` (a test of an interim font). The reference images come from my older site, so ignore their dates ("Dec 26 - 27") and use the dates in `src/data/config.ts`.

## A. Brush headline style
The look: slanted, heavy dry-brush capitals with spiky tapered tips, yellow `#FFEC00`, with a hard pink `#FF2E88` offset copy behind it (about 7 px right and down, no blur).

**Step 0, find the exact font.** Open https://cybersectest.onrender.com in the browser, and read the computed `font-family` (and the loaded font files in the network tab) of two things: the "CRUISE NIGHT CITY" heading and the "CYBERKAVACH" lettering. If the font is open-licence (for example on Google Fonts), install it with fontsource and use it. If it is a custom or commercial font file, do NOT copy the file: report its name to me and use the interim font below.

**Interim font (use until the exact one is confirmed):** `@fontsource/reggae-one`. Recipe, as a reusable `.brush` heading component:
- uppercase, `letter-spacing: 0.07em`, `line-height: 1`
- `transform: skewX(-22deg) scaleY(0.86)`, `transform-origin: left bottom`
- colour `#FFEC00`; a second copy (`::after` with `content: attr(data-text)`, colour `#FF2E88`) offset by `translate(7px, 7px)` behind it
- on yellow backgrounds invert: fill `#06141C` with the pink offset
- no blur, and do NOT add the roughening displacement filter (in my test it looked like a glitch, not a brush)
- keep the existing slice, decode and glitch hover effects working on it

**Where to use it:** every section title (CRUISE NIGHT CITY, THE 9 GIGS, MISSION SCHEDULE, JACK IN & REGISTER, BECOME A BACKER, CONTACT), the event title in each stage scene, and the briefing statement. Size `clamp(44px, 7vw, 120px)`.
**Where NOT to use it:** body text, nav, buttons, tiny labels, the countdown numerals.
**Do not change** the opener or gateway wordmark (the glyph stands in for the "B"). Only if I later say yes, restyle those letters in the brush style with the glyph kept as the "B".
**Type system now:** brush for titles; Russo One for numerals, tiles and display UI; Barlow Semi Condensed for body (at least 16 px); JetBrains Mono for small labels (at least 12 px). Remove Anton and any unused font from the build.

## B. Opener countdown block (like the reference)
Place a block in the left column of the opener, below the existing title lockup and the "PCCOE EDITION" tag, above the bottom bar. It must not cover David's head or face.
1. Headline: `9 GIGS. 48 HOURS. NIGHT CITY.` in Russo One, white, uppercase, about 30 px, on a dark plate `rgba(5,8,12,0.75)`.
2. A line: `T-MINUS // {event dates from config}` in cyan `#17E3FF`, mono, 14 px, letter-spacing 0.08em.
3. Four tiles: DAYS, HOURS, MINS, SECS.
   - Size 118 x 108 px on desktop (72 x 76 px on mobile, all four in one row), gap 16 px.
   - Background `rgba(9,13,20,0.92)`, 1 px border `rgba(255,236,0,0.35)`, with the top-left and bottom-right corners cut 14 px; the border must follow the cut (draw it with an inner pseudo-element or SVG, not a plain `border`).
   - Numerals: Russo One, 46 px, `#FFEC00`, tabular figures, always two digits.
   - Label: 11 px, letter-spacing 0.22em, uppercase, `#8A93A3`.
4. Behaviour: digits roll over on change (0.25 s). The seconds tile pulses softly. Hover on a tile shows the total in that unit (for example `= 417 HRS`), click cycles it. Minutes and seconds stay 0 to 59. States: `LIVE NOW` and `SEE YOU NEXT YEAR`. Keep the IST logic. Update one ARIA live region at most once per minute.
5. Remove the slim D/H/M/S text from the bottom bar. Keep the date, venue and buttons there.

## C. Report back
Desktop (1440) and mobile (390) screenshots of the opener with the block, a close-up of the tiles, and one section title in the brush style on a dark background and on a yellow one. Then stop for review.
