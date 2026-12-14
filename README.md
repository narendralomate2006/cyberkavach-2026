# CyberKavach 2026 — OWASP Student Chapter, PCCOE Pune

Interactive cyberpunk web experience for **CyberKavach 2026**, built with Vite, React, TypeScript, Tailwind CSS, GSAP + Lenis, and Three.js (`@react-three/fiber`).

## Key Architecture (v2 Redesign)

- **Opener (`src/scenes/Opener.tsx` + `src/components/OpenerDepthCanvas.tsx`)**: Full-bleed Yellow Dawn key-art opener with dual-layer WebGL depth parallax (`bg` ghost-free sky/cityscape + `fg` David Martinez cutout), push-in animation (`1.10 -> 1.00`), Cyberpunk-2077-styled razor-slashed `CyberpunkTitle` sitting cleanly behind David's silhouette, IST countdown strip, and pixel-mosaic scroll dissolve.
- **Briefing Strip (`src/components/BriefingStrip.tsx`)**: Velocity-skewed neon marquee, concise mission statement, and 3 counter slabs.
- **Night City Stage (`src/scenes/NightCityStage.tsx`)**: Two-state interactive stage:
  - **MAP**: 9 clickable neon buildings on an acid-yellow-to-teal dawn skyline with peeking character guides on hover/focus and touch horizontal scroll on mobile.
  - **SCENE**: Single full-focus event stage with Cyberpunk 2077 title, known fact pills, `BRIEFING INCOMING` stamp when details are still pending, `70-85%` stage-height guide character with interactive clickable speech dialogue, `01-09` bottom rail + arrow/digit keys + swipe, `0.9s` film-burn wipe, and `.ics` calendar export.
- **Timeline & Jack-In (`src/scenes/TimelineAndJackIn.tsx`)**: Two-day neon spine schedule with 3D-tilt cards, sticky desktop Jack-In registration queue, mobile bottom `JACK IN` drawer, and bundled multi-event `.ics` calendar export.
- **Crew, Backers & Contact (`src/scenes/CrewAndContact.tsx`)**: Wide `Become a backer` sponsorship banner, venue/organiser details, and FAQ accordion.
- **Jack-In Terminal (`src/components/JackInTerminal.tsx`)**: `Ctrl+K` or `` ` `` command shell (`help`, `events`, `goto <slug|1-9>`, `map`, `date`, `register`, `sponsor`, `whoami`, `flag`).

## Commands

```bash
npm install
npm run dev      # local development server
npm run build    # production TypeScript check + Vite bundle
```

## Confirmed Details vs Pending Organizer Items

Per `2-fill-in/event-details-TEMPLATE.md`:
- **Confirmed Organizer**: OWASP Student Chapter, PCCOE Pune
- **Confirmed Venue**: Pimpri Chinchwad College of Engineering (PCCOE), Pune
- **Confirmed Contact Email**: `narendralomate2@gmail.com`
- **Confirmed Main Portal**: Unstop hackathon registration link (`src/data/config.ts`)
- **Confirmed Instagram**: `@pccoe_owasp`

### Developer Notes / Items Still to Confirm in `src/data/config.ts` & `src/data/events.ts`
1. **Event Dates Discrepancy**: Top line of `event-details-TEMPLATE.md` says `26 to 27 December 2026 (confirm)`, while `Start/End` fields specify `1 January 2027` to `2 January 2027`. Currently configured to `1 – 2 Jan 2027` (`2027-01-01T00:00:00+05:30`). Update `SITE_CONFIG.datesDisplay` and `eventStartIso`/`eventEndIso` once finalized.
2. **Exact Clock Timings**: `HH:MM` IST start/end times and per-event room/hall assignments are not yet confirmed; hidden cleanly from public UI under the `BRIEFING INCOMING` stamp rule until populated.
3. **Google Maps & Sponsorship Brochure URLs**: Currently hold the `@pccoe_owasp` Instagram URL from the intake sheet; replace in `src/data/config.ts` when final PDF/Maps links are ready.
4. **Sponsor Logos, Speaker Bios, Team Sizes, Fees, Prizes, Additional Socials (LinkedIn/GitHub/X)**: Empty in the intake sheet and intentionally omitted from public UI (`TODO_*` keys in `src/data/config.ts` and `src/data/events.ts`).
