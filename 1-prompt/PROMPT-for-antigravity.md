# CyberKavach 2026: Website Build Prompt (paste everything below into Antigravity)

### 0. Role and mission

You are a senior creative developer and art director. Build **CyberKavach 2026**, the flagship cybersecurity event website of the OWASP Student Chapter, PCCOE Pune. The theme is **Cyberpunk: Edgerunners**: high tech, low life, neon-soaked megacity, hackers and outsiders against corporations. The site must feel like a cinematic game intro, not a template. Work in the phases listed in section 13. After each phase, run the dev server, open it in the browser, take desktop (1440 px) and mobile (390 px) screenshots, and fix every issue before moving on.

The event has 9 activities: Inauguration, School Session, College Session, Linux, Speaker Session, QuestCon CTF, Escape Room, OWASP Got Talent, Valedictory. Event dates: 26 to 27 December 2026 (confirm in the config file). Tagline options already used on the current site: "The future is not secure. Make it yours." and "Enter the network. Break the limits." and "Explore. Exploit. Defend."

**Hard rules.**
- Never invent facts (times, venues, prizes, names, links, numbers). Real event details are in `event-details-TEMPLATE.md` (filled in by the team). Put every unknown in `src/data/config.ts` and `src/data/events.ts` as `'TODO_...'` values, render them as a visible "Details soon" state, and list all TODOs in `README.md`.
- No lorem ipsum, no stock gradient hero, no default Tailwind look.
- Characters must never look like pasted images. Follow section 5 exactly.
- Credit line in the footer: "Character art and glyph (c) their respective owners (Studio Trigger / CD Projekt Red). Fan tribute, non-commercial."

### 1. Tech stack

- Vite + React + TypeScript, Tailwind CSS with a custom theme (tokens in section 4).
- Three.js via `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` for the 3D city and effects.
- GSAP + ScrollTrigger for timelines and scroll scenes, Lenis for smooth scrolling, Framer Motion only for small UI transitions.
- Static output deployable on Render or any static host. **Use hash routing** (`#/events/questcon-ctf`) so deep links work without server rewrites. No backend. Forms use Google Forms links, `mailto:` or a form service.
- Folder layout: `src/data` (config, events, sponsors, contacts), `src/scenes` (Splash, Hero, City, EventScene), `src/components`, `src/shaders`, `public/assets/{characters,logo,video,bg,audio}`.

### 2. Asset preparation (do this first)

The folder `public/assets/` is already supplied and laid out. Use it as is:
- `logo/glyph-green-original.png` (green glyph on black) and `logo/glyph-green-transparent.png` (transparent version).
- `characters/original/*-original.png`: Lucy, Rebecca, Maine, David. Lucy already has a transparent background. The others have white backgrounds and low resolution.
- `characters/cutout-draft/*-cutout-draft.png`: rough transparent drafts made by a simple background removal. Treat them as drafts: check every edge at 200 percent zoom and redo any that have white halos or missing parts.
- `reference/david-keyart-style-reference.png`: the art direction reference (section 16A).
- `video/`: see section 17.

Tasks:
- **Characters:** produce clean transparent PNG masters from the originals (use the drafts only if they are good). Remove white fringes (erode alpha 1 px, then decontaminate edge colour). Upscale 4x with an anime-tuned upscaler (Real-ESRGAN anime model or equivalent) and export WebP at about 1600 px tall plus a 600 px mobile version. Keep the originals. If any result looks smeared, say so in the README and ask for better source art rather than hiding it.
- **Glyph:** vectorise to a clean SVG (potrace or equivalent) so it can be drawn on with a stroke animation and recoloured. Keep the PNG as fallback. Sample the exact green from the file and use it as `--glyph-green`.
- **Backdrop art:** no still backdrops are supplied. Create placeholders now (dark gradient plus procedural neon skyline) so the build works, and structure code so real files drop in at `assets/bg/hero-layer-*.webp`. Provide the prompts in section 14 for generating the real ones. The splash and scene videos already exist (section 17).

### 3. Information architecture (single page, scroll driven)

1. Splash (once per session, skippable)
2. Sticky HUD navbar
3. Hero landing with countdown
4. About CyberKavach
5. The City: interactive 3D map of all 9 events
6. Nine event sections, one scene each
7. Schedule (Day 1 and Day 2)
8. Registration
9. Sponsors
10. Contact and FAQ
11. Footer

Nav items: Gate, City, Events, Schedule, Register, Sponsors, Contact. A persistent **Register** button (magenta) stays visible. Utility buttons: **Pause FX**, **Replay Intro**, **Sound** (default OFF).

### 4. Visual system

- **Background:** `#050608`. **Surfaces:** `#0B0F14` with 1 px borders at 12 to 18 percent white.
- **Neon:** cyan `#00F0FF` (primary), magenta `#FF2E88` (Lucy and Rebecca accents, CTA), yellow `#FCEE0A` (David's jacket, warnings, highlights), purple `#9D4EDD`, red `#FF1744` (alerts, glitch), glyph green (sampled). Rule: one dominant neon per section, one accent. Do not use all colours at once.
- **Type:** wide techno display font for titles (Orbitron, Michroma or similar), Chakra Petch or Rajdhani for UI, JetBrains Mono for terminal text. Self-host fonts. Minimum body size 16 px.
- **Contrast fix:** small labels such as kickers and year lines must reach WCAG AA (4.5:1). The current site's purple and red small text is too faint; use brighter tints or add a dark backing plate.
- **Shapes:** clipped-corner buttons and panels (`clip-path` with 10 px chamfers), thin HUD brackets, hazard-stripe dividers, scanline and grain overlays at low opacity.
- **Style matching for 3D:** the characters are flat cel-shaded. Every 3D object (city, props) must use flat or two-tone shading with an inverted-hull outline shader and a limited palette. No photoreal textures or PBR gloss, or the characters will look pasted on.
- **Glitch effect:** RGB-split text and slice displacement, short bursts only (see accessibility limits in section 12).

### 5. Making the characters look like they live in the world (critical)

Apply this to every character appearance (splash, hero, event scenes).

**Layer stack, back to front, per scene:**
1. Sky and far skyline (slowest parallax).
2. Mid buildings with neon signs (flickering, with a shared `--sign-color` variable).
3. Near props: railings, vending machines, cables, signs.
4. **Neon glow blob** behind the character: radial gradient in the nearest sign's colour, blurred about 80 px, 35 to 45 percent opacity, `mix-blend-mode: screen`.
5. **The character** (see below).
6. **Fog band** in front of the lower 15 percent of the body, slowly drifting, so the feet sink into the scene.
7. **Foreground occlusion:** at least one element crossing in front of the character (rain streaks, steam, a pole, hanging wires, a blurred sign edge). This single trick removes most of the "sticker" feeling.
8. Global overlay: film grain, subtle chromatic aberration at the edges, vignette.

**The character layer itself:**
- **Grounding:** all layers share one ground line. The character's feet sit on it. Add a soft **contact shadow** ellipse under the feet and a **wet-floor reflection**: flipped copy, 20 to 25 percent opacity, 2 px blur, masked with a vertical gradient fade, with a ripple distortion (SVG `feTurbulence` or a shader) so the reflection wobbles.
- **Colour grading to match the scene:** apply `contrast(1.08) saturate(1.1)` and a tint overlay (duplicate sprite as a mask, `mix-blend-mode: soft-light`) that is cyan on one side and magenta on the other, so the character is lit by the same neon as the background.
- **Rim light:** in WebGL, render each character as a textured plane and add a fragment shader that detects the alpha edge (Sobel on the alpha channel) and adds a 2 to 3 px neon edge glow in the nearest light's colour. CSS fallback: stacked `drop-shadow` filters (0 0 2 px neon, 0 0 14 px neon at low alpha). The rim colour must change when nearby signs flicker, using the shared uniform or variable.
- **Depth and scale:** scale characters by their depth in the scene (a character further back is smaller, slightly blurred, lower contrast). Add a 0.3 to 0.6 px blur to match the backdrop's sharpness, so the character is never sharper than its world.
- **Life:** idle breathing (scaleY 1 to 1.012 over 3.5 s), hair and jacket sway via a vertex displacement shader weighted by the upper 25 percent of the sprite, tiny 3D tilt (max 3 degrees) following the cursor or device tilt, with the shadow shifting opposite. Blink and eye glow are optional, only if layered art is supplied later.
- **Entrance:** never pop in. Characters emerge from fog with a hologram scanline reveal (clip-path wipe plus 2 frames of RGB split), 0.8 s, `power3.out`.
- **Interaction:** on hover, the glow intensifies and a holographic name tag appears (handle, role, event). Clicking opens that character's event.
- **Do not:** use boxy drop shadows, leave white halos, light the character uniformly, let the feet float, crop at straight edges, or place photoreal backgrounds behind flat art.

### 6. Splash screen with video (about 7 seconds, skippable)

(Timing is superseded by section 16E. Keep the video specs and fallbacks below.)

Show once per session (use `sessionStorage`), with **Replay Intro** in the HUD. A **Skip** button appears after 1 second. Show a real loading bar tied to asset preloading, not a fake timer. Respect `prefers-reduced-motion` (show a static title and a single Enter button).

Timeline (GSAP master timeline):
- **0.0 to 0.8 s:** pure black. The green glyph draws itself as a spray-paint stroke (SVG stroke reveal), with a slight drip animation, then pulses once. Low bass hit if sound is on.
- **0.8 to 2.4 s:** the splash video (neon rain city flythrough, muted, looping, poster image while loading) fades in behind a dark overlay with RGB split and scanlines. A terminal panel types boot lines: `MOUNTING KERNEL // OWASP_PCCOE_CORE_v2.6`, `SYNCING NEURAL LINK :: SECTOR-07_NIGHT_GRID`, `ACTIVATING CAM_01..CAM_06 SURVEILLANCE FEEDS`, `DECRYPTING HOLOGRAPHIC INTERFACE... OK`, `STATUS: READY FOR OPERATOR INITIALIZATION`.
- **2.4 to 3.8 s:** the title `CYBERKAVACH` **decodes character by character** from random glyphs (cipher decode), then glitches once. `2026 // SECTOR-07` and the tagline fade in.
- **3.8 to 5.0 s:** the four character silhouettes appear in the video's lower third, lit only by rim light, then fill in colour one by one (David, Lucy, Rebecca, Maine), each with the section 5 treatment.
- **5.0 s:** `INITIALIZE SYSTEM` button pulses. Idle until clicked (auto-enter after 12 s if ignored).
- **On click (1.2 s):** warp jump. Streaks accelerate, the camera dollies forward through the neon gate, a white-cyan flash (single, soft, under 100 ms), and the hero fades in with the camera settling. No hard cut.

If the video fails to load, fall back to the animated canvas background (or the fallback clips in section 17) so the splash never breaks.

### 7. Hero landing with countdown

- Full-viewport layered scene (section 5): night street, towering signs, rain. Left or centre: the title block. Right or centre-back: David and Lucy in front, Rebecca and Maine slightly behind and smaller, staggered so nobody overlaps a face.
- Title `CYBERKAVACH 2026` in the display font with the chromatic glow. Above it a chip: `OWASP Student Chapter • PCCOE Pune // PRESENTS`. Under it the tagline, one line of description, and two buttons: `EXPLORE THE CITY` (outline cyan) and `REGISTER NOW` (filled magenta).
- **Countdown:** four chamfered tiles (Days, Hours, Mins, Secs) with flip or glitch-tick animation per change. Target constant `EVENT_START = 2026-12-26T09:00:00+05:30` (placeholder, confirm). Use the fixed IST offset, not the viewer's timezone. After the start it switches to `LIVE NOW`, and after the end to `SEE YOU NEXT YEAR`. Update with `requestAnimationFrame` or one interval, never drifting; pause when the tab is hidden and resync on return.
- **Scroll behaviour:** the hero pins for about 100 vh of scroll while the camera dollies down the street and the characters recede into fog, then the City section arrives.
- **Pointer parallax:** layers move 4 to 40 px by depth following the cursor; on mobile use device tilt with a permission-safe fallback to slow auto-drift.

### 8. The City (3D event map)

An interactive low-poly night city where each of the 9 events is a **district or building** with a neon sign.

- Districts (flavour names; keep editable in `events.ts`): Inauguration = Gate Opening, School Session = Rookie Academy, College Session = Campus Net, Linux = Root Access, Speaker Session = Signal Tower, QuestCon CTF = The Grid, Escape Room = Lockdown, OWASP Got Talent = Afterlife Stage, Valedictory = Last Transmission.
- Orbit-limited camera (no free fly), gentle auto-rotate, hover highlights a building with an outline pulse and a tooltip (event name, day, time). Click flies the camera to the building (1 s) and scrolls to that event's section.
- Beneath it, a **2D grid of 9 event cards** as the accessible and mobile fallback (also the default when WebGL is unavailable or on low-end devices). Cards show a character thumbnail, event name, day and time, and a status badge.
- Add ambient life: flying traffic streaks, neon sign flicker, rain, rooftop holographic ads that display `CYBERKAVACH` and the event names.

### 9. Event sections (one scene per event, same template)

Each event gets a full-width scene with its own backdrop crop, its guide character (section 5), and a data-driven info panel. Template fields (all from `events.ts`): title, district name, guide character, status badge (`Open`, `Closed`, `Coming soon`), day, time, venue, who can join, team size, what happens (3 to 5 lines), rules, prizes, what to bring, contact person, register button (Google Form link), add-to-calendar (`.ics` download), share link.

Guide characters and tone:
- **Inauguration:** Maine. Boss-voice welcome, stage-light and spotlight beams.
- **School Session:** David. Rookie learns the ropes; friendly, lighter, yellow accent.
- **College Session:** David. Campus-level challenge; mix of yellow and cyan.
- **Linux:** Lucy. Terminal-first scene, typing animation of real basic commands (`ls`, `cd`, `chmod`) as decoration only.
- **Speaker Session:** Maine. Broadcast tower scene, audio waveform visualiser, speaker cards (name, topic, photo placeholder).
- **QuestCon CTF:** Lucy. **The flagship section and the largest.** Netrunner scene with a hacking HUD, challenge category chips (Web, Crypto, Forensics, Reverse, OSINT, Misc as placeholders), a scoreboard-style teaser panel with sample rows clearly labelled `SAMPLE`, rules, prizes, platform link. Highest visual intensity of the site.
- **Escape Room:** Rebecca. Lockdown scene with a countdown ring, red hazard accents, vault door that opens on scroll.
- **OWASP Got Talent:** Rebecca. Stage with neon spotlights, equaliser bars, performer categories (placeholders).
- **Valedictory:** all four together in a hero-style group shot, "last transmission" terminal text, thank-you messages, and a CTA to follow the chapter.

Transitions between event sections: glitch wipe using clip-path slice polygons (0.5 s), never a hard cut. Each section's content staggers in on scroll (fade, 24 px rise, 0.08 s stagger).

### 10. Schedule, registration, sponsors, contact, footer

- **Schedule:** two-tab timeline (Day 1, Day 2). Vertical rail with glowing nodes, current-event highlight once live, filter chips by event, each row links to its section.
- **Registration:** a card per event with fee (or `Free`), team size, deadline, status and a Register button to its form link. A top block explains the steps (1 choose events, 2 fill form, 3 pay if required, 4 confirmation). Include `Register for all` if one combined form exists. Clearly show closed or full states.
- **Sponsors:** tiers (Title, Platinum, Gold, Community and Knowledge Partners). Logos in a grid, greyscale at rest and neon outline on hover, each linking out. A `Become a sponsor` CTA opens a `mailto:` and links the brochure PDF (placeholder). Do not place sponsor logos on or touching the characters.
- **Contact:** coordinator cards (name, role, phone, email, photo placeholder), campus address with a map embed or link, social links (Instagram, LinkedIn, GitHub, X as available), and a short FAQ accordion (Who can attend? Is there a fee? Do I need a laptop? Certificates? Food? Accommodation?). Answers are placeholders until supplied.
- **Footer:** glyph, tagline, quick links, social icons, copyright, the credit line from section 0, and a small `Built by OWASP PCCOE` line.

### 11. Global motion, cursor, audio, easter eggs

- Smooth scrolling with Lenis, GSAP ScrollTrigger scenes, easing `power3.out` for entrances and `power2.inOut` for transitions. Durations 0.4 to 1.2 s; nothing decorative blocks interaction.
- Custom crosshair cursor on desktop that expands on interactive elements (hide on touch).
- Optional ambience and UI blips via Howler or Web Audio. Audio choice is made at the splash sound gate (section 16D), remembered per session, and toggled in the HUD. Never autoplay audio.
- **Pause FX** disables glitch, particles, rain and parallax at once and persists for the session.
- Easter egg: the Konami code triggers a 3 s "cyberpsychosis" glitch mode with a small reward banner.
- A cursor-following light pool on dark sections and a hover scan sweep on cards.

### 12. Performance, accessibility, responsive

- **Performance:** LCP under 2.5 s on a mid-range Android over 4G. Lazy-load below-the-fold scenes and the 3D city. Cap device pixel ratio at 1.5. Pause rendering when the tab is hidden or the canvas is offscreen. Under 150 draw calls. Compress all images (WebP or AVIF), define explicit sizes to avoid layout shift. Detect low-end devices (low core count or memory, WebGL fail) and switch to the 2D layered fallback automatically.
- **Mobile:** below 768 px replace the 3D city with the 2D card grid plus parallax layers, show one character per scene, reduce particles by about 70 percent, tap targets at least 44 px, no hover-only information.
- **Photosensitivity:** no flash faster than 3 per second, no large-area full-white flashes except the single soft transition flash in section 6. Glitch bursts last 150 ms or less and are spaced at least 2 s apart.
- **Reduced motion:** with `prefers-reduced-motion`, disable parallax, glitch and auto-play video, show static scenes, keep content fully usable.
- **Accessibility:** semantic landmarks and heading order, keyboard-reachable everything, visible focus rings in neon, alt text for characters and logo, captions or text equivalents for the splash terminal text, ARIA live region for the countdown set to polite and updated at most once per minute for screen readers, colour contrast AA.
- **SEO and sharing:** title, meta description, Open Graph and Twitter images (a hero crop), favicon from the glyph, `theme-color #050608`, JSON-LD `Event` data for the event.

### 13. Build order and checks

1. **Foundation:** project, tokens, fonts, data files with TODOs, hash router, HUD navbar, footer.
2. **Asset pipeline:** process characters and glyph, placeholder still backdrops, register the supplied videos, `AssetPreloader`.
3. **Splash:** full timeline, skip, replay, fallbacks, `?video=` switch.
4. **Hero and countdown:** layered scene and the section 5 character treatment. **Stop and review screenshots of this phase before continuing; it sets the quality bar for every later scene.**
5. **City:** 3D map plus 2D grid fallback.
6. **Nine event scenes** from the single template, QuestCon CTF last and richest.
7. **Schedule, registration, sponsors, contact, FAQ.**
8. **Polish:** transitions, audio toggle, easter egg, Pause FX.
9. **QA:** run the checklist below, fix everything, write README.

### 14. Prompts for the missing still art (use in any image generator)

- **Hero backdrop (generate as separate depth layers if possible):** "Wide 21:9 illustrated cyberpunk megacity street at night, flat cel-shaded anime style, thick neon signage, towering buildings, wet ground, empty open space in the centre and right for characters, no people, no text. Layers: sky, far towers, mid buildings with signs, street and floor."
- **Event scene backdrops (one per event):** same style, with the event's mood: stage with spotlights (Got Talent), vault door (Escape Room), server room (Linux), broadcast tower (Speaker Session), hacker den (QuestCon CTF), academy corridor (School and College).

### 15. Definition of done (check every item)

- No placeholder is visible as broken text; every TODO shows "Details soon" and is listed in the README.
- Every character scene has: contact shadow, reflection, matched colour grade, rim light, fog overlap, foreground occlusion, idle animation. No white halos at 200 percent zoom.
- Splash plays once, skips on request, replays, falls back gracefully, never blocks the page for more than 12 s.
- Countdown is correct in IST, survives tab sleep, and switches states at start and end.
- All nine events have a section, a deep link, a register button and an `.ics` file.
- Works at 390, 768, 1024 and 1440 px, with 3D on and with the 2D fallback.
- Lighthouse on mobile: Performance 80 or higher, Accessibility 95 or higher.
- No console errors, no layout shift on load, no audio autoplay.
- Tested in Chrome, Edge, Firefox and Safari (iOS), including reduced-motion and Pause FX.

### 16. Reference-driven upgrades (wins over sections 4, 6, 7 and 8 where they differ)

These come from the Edgerunners key art (David seen from behind, `reference/david-keyart-style-reference.png`), the current live site, *Here Be Monsters* and Beunwrapd *Beyond Limits 2027*. Reinterpret the ideas for CyberKavach. Do not copy their text, assets, layouts or branding.

**A. Art direction from the David key art (the style bible for every backdrop and 3D object)**
- Flat, saturated colour planes with thick dark linework and two or three tones per object. No gradients on art, no photoreal texture.
- Signature palette: acid yellow sky (about `#F2E600`, sample it from the image), deep teal city silhouettes in three layered values (about `#10303E`, `#17465A`, `#0B1F29`), orange lit windows (about `#F29A2E`), and one small accent of red or green LED detail.
- Composition: a low camera looking up, towers converging, the character large in the foreground and the city as flat shapes behind them. Use it for the hero, the Inauguration and the Valedictory.
- Two moods, one system. **Yellow Dawn** (the key-art look: yellow sky, teal towers) for Inauguration, Valedictory and the hero's first frame. **Night Neon** (dark, cyan, magenta, yellow signs) for everything else. Characters keep the same linework in both, and their grade shifts to match.
- Echo the jacket detail: a glowing red-and-green circuit "spine" pattern as a recurring UI motif (dividers, loaders, the scrollbar track).

**B. Keep what the current live site already does well**
- The hazard-tape incoming holocall card with a character portrait and a waveform, the CAM_01 to CAM_06 surveillance grid behind the title, the slanted heavy yellow title with a red offset, the yellow "JACK IN" button, Pause FX and Intro controls, and the scrollable 3D avenue with a zone card per event and a bottom strip of 9 event tabs.
- Fix these: the splash's first screen has no character in it (add one, section 5 treatment); the 3D avenue is dark and sparse (add denser signage, billboards that show the character art, a wet reflective road, passing traffic streaks and steam, and brighter focal lights per zone); the sponsor slots read as empty boxes (give open slots a designed state: hexagon frame, "SLOT OPEN", tier name, and a Become a Sponsor button).

**C. From Beunwrapd *Beyond Limits 2027* (energy and motion, not its light theme)**
- **Real loader:** a full-screen loading state with a percentage and a stage label on a thin gradient progress line, tied to actual asset preloading. Use labels like `MOUNTING KERNEL 37%`.
- **Giant type with a pixel dissolve:** the title is huge and edge to edge, and its lower edge breaks into a mosaic of neon blocks that dissolve into rain particles on scroll.
- **One hero 3D object:** their glossy 3D logo is the most memorable thing on the page. Do the same: extrude the green glyph into a 3D emissive object with bloom, a slow float and pointer reaction, shown in the splash and again in the hero.
- **Marquee bands:** a hazard-tape ticker between major sections, repeating `NO FUTURE FOR THE SLOW // JACK IN // 9 GIGS // DEC 26 to 27`, speed reacting to scroll velocity.
- **Fanned 3D cards for the 9 events:** a stack of tilted cards that fans out in an arc on scroll or hover, with perspective tilt toward the cursor and a lift on hover. Click opens the event. Use it as the overview above the 3D city.
- **Scroll-driven timeline:** a vertical neon line with Day 1 and Day 2 cards flying in on rotateX and rotateY, pinned one by one as the user scrolls, with a big side label that changes (`DAY 1`, `DAY 2`).
- **Ring cursor** that grows over interactive items.

**D. From *Here Be Monsters* (restraint and immersion)**
- **Sound gate first:** the very first screen is only the glyph, the title and two buttons: `ENTER WITH SOUND` and `ENTER SILENT`. The choice is the user gesture that allows audio, is remembered for the session, and replaces any default-off toggle. The loader runs behind this screen and enables the buttons when ready.
- **Interaction as navigation:** let the user drive through Night City with arrow keys, scroll or drag, with floating holographic text fragments (event names, one-line taglines) drifting past, instead of only clicking cards. Show a small key hint.
- **Quiet framed overlays:** event details open in thin-bordered panels with minimal chrome and a single back link, leaving most of the screen to the scene. Use empty space and silence deliberately between loud moments.

**E. Revised splash order (replaces the timing in section 6; keep its video specs and fallbacks)**
1. Sound gate and loader screen (glyph, percent loader, the two buttons). Skip is always visible.
2. After the choice, about 7 seconds: the spray-paint glyph draw, video fade-in, boot terminal, the hazard-tape holocall card from the live site, title decode with the pixel dissolve, then the four characters in Yellow Dawn light.
3. `JACK IN // ENTER NIGHT CITY` button, then the warp jump into the hero as in section 6.

### 17. Supplied video assets (already in `public/assets/video/`; do not create placeholder video)

Each clip has an `.mp4`, a `.webm` and a `-poster.jpg`. All are silent, 1280x720, about 9 seconds, already looped with a crossfade, under 3 MB.
- `splash.mp4`, `splash.webm`, `splash-poster.jpg`: the default **main splash** (a copy of `gemini/gemini-a-night-neon-avenue`).
- `gemini/gemini-a-night-neon-avenue`: the main splash background and the Night Neon mood.
- `gemini/gemini-b-yellow-dawn-skyline`: **Yellow Dawn** mood, used behind the hero's first frame, Inauguration and Valedictory.
- `gemini/gemini-c-data-tunnel`: **QuestCon CTF** section background and any loading moment.
- `fallback-procedural/splash-a-night-neon-avenue`, `splash-b-yellow-dawn-skyline`, `splash-c-data-tunnel`: **fallback set**, procedurally rendered, exact loops, about 2 MB, no watermark. Load these automatically if a primary file fails to load or the connection is slow (use `navigator.connection.saveData` or an effective type of 2g or 3g).

Rules for using them:
- Read the splash from a single `SPLASH_VIDEO` config value. Support a `?video=` URL parameter (for example `?video=gemini/gemini-a-night-neon-avenue` or `?video=fallback-procedural/splash-a-night-neon-avenue`) so the clips can be compared without editing code.
- Markup: `<video autoplay muted loop playsinline preload="metadata" poster="...">` with the WebM source first and the MP4 second. Never rely on audio from the file.
- **Readability:** the centre of the avenue and the tunnel is bright. Put a dark overlay behind the title and buttons (about 45 to 60 percent black, stronger in the middle, using a radial gradient) and verify `CYBERKAVACH` and the buttons reach 4.5:1 contrast on every frame of the loop.
- **Corner mark:** the generated clips carry a small sparkle mark in the bottom-right corner. Keep the bottom HUD bar, footer gradient or caption plate over that corner on every page that shows these videos. Do not stretch or crop the video to hide it.
- **Mobile:** use `object-fit: cover` with `object-position: 50% 50%`, and on screens narrower than 768 px show the poster image instead of the video if data saver is on.
- Respect `prefers-reduced-motion`: show the poster, not the video.
- When the characters are placed over these videos, regrade them to match: warm orange and teal for Yellow Dawn, magenta and cyan for Night Neon.
- After the comparison is finished, delete the unused clips so the build stays small.
