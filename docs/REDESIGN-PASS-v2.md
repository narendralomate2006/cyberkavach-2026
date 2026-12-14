# CyberKavach 2026: Redesign Pass v2 (paste into Antigravity)

This pass REPLACES the original prompt wherever they conflict. Do not restart from scratch. Refactor the existing project: keep the data files (`src/data/*`), the asset pipeline, the preloader, the sound gate and splash logic, the 3D glyph, the countdown logic, the character compositing (Section 5 of the original prompt), and the supplied videos. Restyle and restructure everything else as described here. Work in the steps in section 10 and stop for my review after steps A and B.

New assets are in `public/assets/opener/` and `public/assets/reference/title-style-options.png` (read section 4 before looking at it).

## 1. What is wrong with the current site (from a screen recording of the running build)

1. **Too long and repetitive.** The nine events appear five times: fan cards, the 3D city strip, a nine-card grid, nine stacked event sections, and nine registration cards, plus the schedule. The page is about 15 screens tall.
2. **Placeholder noise.** "Details soon" appears dozens of times (every field, every card, the footer socials). It makes the site look empty and templated.
3. **The 3D city is unfinished.** It is a few dark slabs with floating neon bars: no windows, no skyline, no ground, labels that overlap or get cut off ("07 LOC"), and a camera that ends up inside a tower. It does not match the flat outlined art of the characters.
4. **Sameness.** Every panel is the same dark chamfered rectangle with tiny all-caps monospace text and random yellow/cyan/green badges. Headings use the default "AI cyberpunk" fonts (Orbitron and Chakra Petch). It reads as a template.
5. **Hero title is boxed and clipped.** The title sits inside a dark rectangle that hides the yellow sky, and the last letter "H" is cut off by the panel edge. The characters are small and crowded into a corner.
6. **Event scenes are weak.** One small cropped character (sometimes torso only) on the right, a large empty dark area, and tables of "Details soon". Nothing is interactive.
7. **Registration is nine identical cards** with the same "Register via main portal" button.
8. **Routing bug.** The address bar shows `#/events/<slug>` while the user is on the hero, the city or the schedule, and it keeps changing as they scroll. Scrolling must not change the URL route.
9. **Animation is generic.** Mostly fade-ins and hover glows. There is no choreography, no anticipation, no signature moments.
10. **Footer and contact show raw placeholders** ("LinkedIn: Details soon | GitHub: Details soon").

## 2. Principles for this pass

- **Less scroll, more stage.** Target at most 5 screens of page height on desktop (not counting overlays). One screen, one idea.
- **Show each event once, as an experience** (section 5), not as repeated cards.
- **Everything reacts.** Pointer, scroll velocity, keyboard and touch all change something visible.
- **No field-level placeholders.** Hide what is unknown (section 8).
- **One visual system.** Three panel types, one colour rule, one type system.
- **No hijacked scroll.** The page scrolls normally. Event switching uses click, swipe, arrows and number keys.

## 3. New site map (replaces section 3 of the original)

1. **Opener** (100 vh): key-art depth parallax, title slam, countdown strip, JACK IN.
2. **Briefing strip** (about 60 vh): marquee, one big statement, three counters.
3. **Night City stage** (100 vh): district map and the event stage (section 5). This is the core of the site.
4. **Timeline and Jack-In** (about 120 vh): schedule and the single registration drawer (section 6).
5. **Crew, backers, contact, FAQ, footer** (about 100 vh).

Remove: the 3D slab city, the nine-card grid, the nine stacked event sections, the nine registration cards, and the separate fan-card block (its role moves into the stage rail). Remove their CSS, routes and dead code. Keep hash routing only for explicit event selection (section 9).

## 4. Opener: use the David key art (replaces Hero in the original)

Files:
- `opener/keyart-original-2400.png` (the art), `opener/keyart-depth.png` (grayscale depth: white = near, black = far), `opener/keyart-character-mask.png` (white = David and his coat), `opener/keyart-opener.mp4/.webm/-poster.jpg` (pre-rendered 8 s parallax loop, fallback).

Build:
- **Depth parallax in WebGL** (R3F or a raw shader): a plane with the art, displaced by the depth map. Pointer moves the camera slightly (maximum 14 px of shift at 1440 px wide, smoothed). On mobile use device tilt with a slow auto-sway fallback. On load, push in from 1.10 to 1.00 over 1.6 s with `expo.out`.
- **The title sits BEHIND David.** Render the title between the sky/buildings and the character: use `keyart-character-mask.png` to occlude the title so his head and shoulders overlap the letters. Title spans most of the width. This is the signature look of the opener.
- **Title colours on Yellow Dawn:** fill `#06141C`, hard magenta block shadow, thin white inner edge. (Yellow fill is only for dark scenes; see section 5 type rules.)
- **Spine pulse:** the green glyph draws itself once, then pulses a soft green/red glow on the jacket spine (about 52 percent across, 45 to 90 percent down). It must stay subtle and not hide the art.
- **Countdown strip:** a slim bottom HUD bar over the art: `D 17  H 12  M 17  S 51`, the date, a Register button and the JACK IN scroll cue. Not four big tiles. Use the confirmed date and time from `config.ts`. No developer notes in the UI.
- **Fallbacks:** if WebGL fails, `prefers-reduced-motion` is set, or the device is low-end, use the MP4/WebM loop (or the poster if reduced motion).
- The yellow in the art must stay bright (about `#EEE702`). No dark overlay across the sky. Put a dark plate only behind small text if needed.
- Characters are NOT in the opener. David is the opener. The four guides appear in the Night City stage.

## 5. Night City stage: replaces the fan cards, 3D city, event grid and nine event sections

One full-viewport component with two states, **MAP** and **SCENE**.

**MAP state (district map).**
- A 2.5D illustrated skyline in the key-art style: three layers of flat teal silhouettes with thick dark outlines and orange lit windows, a bright dawn sky, slow parallax drift (pointer-driven plus gentle idle). Build it from layered images or SVG, not 3D slabs.
- Nine glowing buildings are the events. Each has a neon sign with the district name (names from `events.ts`). Hover or focus: the building lights up, its guide character peeks out from behind it, a tooltip shows event name and day. Click or Enter: camera push-in transition into SCENE.
- Floating text fragments (event names and one-line taglines) drift slowly across the sky, as in the Here Be Monsters reference. Clicking a fragment opens that event. Respect Pause FX.
- Mobile: same map, larger tap targets, horizontal drag to pan.

**SCENE state (event stage).**
- Layout at 1440x900: **left:** huge outlined numeral (01 to 09) behind the title, event title in the poster style, one-line pitch, up to three fact pills (day, time, venue; show only known ones), and three buttons: `JACK IN` (opens the registration drawer with this event selected), `ADD TO CALENDAR`, `BRIEFING` (opens a side drawer with rules, prizes, eligibility, what to bring). **Centre/right:** the guide character very large (70 to 85 percent of stage height), cropped by foreground fog or props at the knees (this also hides cut-off art), in front of a layered scene backdrop for that event. QuestCon CTF uses `gemini-c-data-tunnel`. Inauguration and Valedictory use Yellow Dawn. The rest use Night Neon.
- **Bottom rail:** nine tokens (number, tiny head, name). The active one glows and carries an animated underline. Keys 1 to 9, left and right arrows, swipe, and the rail all switch events. A `MAP` button returns to the map.
- **Switch transition (about 0.9 s):** a yellow film-burn wipe with a halftone edge slides across diagonally (`power3.inOut`), while the outgoing character slides out with blur and RGB split (0.35 s) and the incoming character slides in from the opposite side with a small overshoot (`back.out(1.2)`), a rim-light sweep passes over it once, the title slams in, then the pills and buttons stagger in (60 ms apart).
- **Guide talks:** clicking or tapping the character opens a holographic speech bubble with 2 to 3 original lines in the guide's voice (write them in `events.ts`, short, no quotes from the show), typed out with a soft blip when sound is on. Each click shows the next line.
- **Mobile:** the character fills the top 55 percent, the info sheet slides up from the bottom, horizontal swipe changes the event, the rail becomes dots plus the event name.
- Reuse the shared character compositing component. Do not duplicate it.
- Guides: Maine (Inauguration, Speaker Session), David (School Session, College Session), Lucy (Linux, QuestCon CTF), Rebecca (Escape Room, OWASP Got Talent), all four (Valedictory).

## 6. Timeline and Jack-In (replaces Schedule and Registration sections)

- **Left: timeline.** A Day 1 / Day 2 toggle and a vertical neon line. Event cards fly in on `rotateX/rotateY` as they enter view and pin one at a time (the Beunwrapd timeline mechanic), with a big side label that changes (`DAY 1`, `DAY 2`). Each card shows only known fields. Clicking a card opens that event in the stage.
- **Right: sticky Jack-In panel (the only place registration lives).** Step 1: choose events (chips). Step 2: shows the right form link for each chosen event, or the main portal if one form covers all. Step 3: `ADD ALL TO CALENDAR` (one `.ics` with every chosen event). Selection persists for the session. The nav Register button shows a count badge. Closed or full events are shown as such.
- Mobile: the panel becomes a bottom drawer opened from a sticky `JACK IN (n)` button.

## 7. Typography system (replaces section 4 type rules)

Remove Orbitron and Chakra Petch from headings. Install self-hosted fonts via fontsource: `@fontsource/anton`, `@fontsource/russo-one`, `@fontsource/rubik-glitch`, `@fontsource/barlow-semi-condensed`, `@fontsource/noto-sans-jp` (weight 700), and keep `@fontsource/jetbrains-mono` for terminal text only. All are open-licence.

- **Display / titles: Anton, "poster slab" style.** Uppercase, skewed -8 degrees, big (`clamp(56px, 9vw, 160px)`). On dark scenes: yellow `#F2E600` fill, hard black block shadow (offset 14 px built with a layered pseudo-element, not blurry), and a thin magenta outline layer offset 2 px. On Yellow Dawn scenes: dark fill `#06141C` with a magenta block shadow. See `reference/title-style-options.png`, style A.
- **Accent: spray and drips (style C).** For kickers and the "2026" lockup: Russo One with a green speckle halo (SVG `feTurbulence` plus `feDisplacementMap`) and 3 to 6 animated drips in the glyph green. Use `Rubik Glitch` only for the "2026" numerals and during glitch bursts (briefly swap the font).
- **Slice effect (style B):** use only on hover and during transitions: the heading splits into three horizontal bands that jitter 6 to 16 px with a cyan/magenta channel split.
- **Katakana kicker** above major titles: `サイバーカヴァチ // 2026` in Noto Sans JP 700, small, cyan or white.
- **Body:** Barlow Semi Condensed, 17 to 18 px desktop, 16 px mobile, sentence case. **Meta labels:** 12 to 13 px mono, never below 12. No all-caps paragraphs. Maximum letter-spacing 0.06em except tiny labels.
- **Numerals:** giant outlined (stroke only) event numbers as background texture.
- **Colour rule:** one dominant neon per scene plus one accent. Badge colours have fixed meaning: yellow = status or highlight, magenta = action, cyan = info, green = success or live.
- **Panels:** only three types: `plate` (flat dark, hairline border, no chamfer), `slab` (chamfered, used for primary cards), `hud` (thin bracketed, transparent, for overlays).

## 8. Content and placeholder rules

- No "Details soon" per field. Show only known fields.
- If an event has fewer than three known fields, show one stamp, `BRIEFING INCOMING`, in the info area, plus a `Follow for updates` button. Never repeat the stamp elsewhere on the same screen.
- If a socials link or contact is unknown, do not render its icon or row.
- If no sponsors are confirmed, show one wide `Become a backer` banner with tier names as small chips instead of empty tier cards.
- All developer notes ("Confirm vs ...", "(CONFIRM)", "Clock time: ...") belong in `README.md`, not on the page.
- Replace placeholder venue text with the real venue from `config.ts`.

## 9. Motion system (replaces section 11 of the original)

Rules: entrances 0.5 to 0.9 s, micro-interactions 0.15 to 0.25 s, easing `expo.out`, `power3.inOut` or `back.out(1.2)`, never linear. Stagger 40 to 80 ms. At most three things animating at once on screen after the intro. Every animation has a reduced-motion version and respects Pause FX. No flash faster than 3 per second.

Named animations to implement as reusable helpers:
1. **Title slam:** letters drop from scale 1.8 and -3 degrees, 0.5 s `expo.out`, stagger 0.04 s, a 6 px shake for 120 ms, one soft flash under 100 ms, then the block shadow extrudes out over 0.3 s.
2. **Mask reveal lines:** section text reveals line by line from a clip mask (not a plain fade-up).
3. **Scramble decode** on nav items, labels and tooltips (characters resolve left to right over 0.4 s).
4. **Film-burn wipe:** yellow diagonal sheet with halftone edge, used between stage states and at the top of Timeline.
5. **Character swap** as in section 5.
6. **Magnetic buttons:** pull toward the cursor within 60 px, chamfer-sweep fill on hover, 0.96 squash on press, soft blip if sound is on.
7. **Scroll-velocity skew:** big headings and the marquee skew up to 6 degrees with scroll velocity and ease back.
8. **Depth parallax:** every layer has `data-depth`; pointer and scroll move them at different rates.
9. **Counter flip** for countdown digits and briefing counters.
10. **Cursor:** ring that morphs and shows a label (`OPEN`, `DRAG`, `JACK IN`); hidden on touch.
11. **Pixel-mosaic dissolve** on the title's lower edge when scrolling out of the opener (from the Beunwrapd reference).
12. **Idle life:** sign flicker, scanline drift, embers, character breathing and hair sway. All stop with Pause FX.

## 10. Interactivity features (to remove the "template" feel)

1. **Jack-In terminal (Ctrl+K or backtick).** A command palette styled as a terminal. Commands: `help`, `events`, `goto <slug>`, `register`, `date`, `map`, `sponsor`, `whoami`, `sudo`, `flag`. Output types out with the decode effect. Include a small hidden challenge: a base64 string in the DOM and the console that decodes to a team-owned `FLAG{...}` message. Do not promise prizes; the team sets the text in `config.ts`.
2. **Guide dialogue** (section 5).
3. **Map hover and fragments** (section 5).
4. **Stage hotkeys** 1 to 9, arrows, swipe.
5. **Jack-In wizard and bundled calendar file** (section 6).
6. **Countdown:** hover a unit to see the total in that unit (for example total hours), click to cycle the display.
7. **Keyboard and screen readers:** every hotspot, token and fragment is reachable and has a label.

## 11. Mistakes to fix (explicit list)

1. Title clipped on "H" and boxed in a dark rectangle (hero).
2. Hash route changes while scrolling. Fix: scrolling never changes the URL. Set `#/events/<slug>` only when the user selects an event in the stage, using `history.replaceState` (no history spam), and open that event on page load.
3. Overlapping and truncated labels in the city (replaced by the new map; also verify no overlaps at 390, 768, 1024 and 1440 px).
4. Cut-off characters (torso only) in event scenes: use foreground fog or props to hide cropped art; never show a straight cut.
5. Repeated "Details soon" and placeholder socials (section 8).
6. Nine identical register cards (section 6).
7. Tiny text: nothing below 12 px; body at least 16 px.
8. Any horizontal overflow, console error or layout shift.
9. Dead code: delete the removed components and unused assets from the build.

## 12. Build order

- **Step A: Opener, type system and motion helpers.** Install fonts, build the opener (section 4), the title style, the motion helpers, the new nav and footer shell, and fix mistakes 1, 2 and 7. Send desktop (1440) and mobile (390) screenshots of the opener at three moments (before the slam, mid-slam, settled) and of the title at 3x zoom. **Stop for review.**
- **Step B: Night City stage.** Map, scene state, switch transition, guide dialogue, rail, hotkeys, mobile layout. Send screenshots of MAP, three different SCENES (including QuestCon CTF), a mid-transition frame, and mobile. **Stop for review.**
- **Step C: Timeline and Jack-In, terminal palette, briefing strip, backers/contact/footer, placeholder rules, cleanup.** Then run the checklist.

## 13. Acceptance checklist (report each item)

- Desktop page height at most 5.5 times the viewport height. Report the number.
- Count of visible "Details soon" strings on first load of each screen: 0 outside the single stamp rule.
- No clipped or overlapping text at 390, 768, 1024, 1440 px.
- The opener title is occluded by David (screenshot proof) and the sky stays bright yellow.
- Every named animation in section 9 exists, respects Pause FX and reduced motion.
- Registration exists only in the Jack-In drawer and panel.
- Scrolling never changes the URL route.
- Lighthouse mobile: Performance 80 or higher, Accessibility 95 or higher.
- `npm run build` passes with no TypeScript errors, no console errors, no horizontal overflow.
