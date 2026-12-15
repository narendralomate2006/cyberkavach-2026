# Opener v3: make it cinematic, alive and interactive (paste into Antigravity)

DO NOT CHANGE the title, the glyph-as-"B" treatment, or the 2026 lockup. Everything below happens around and behind them. Respect Pause FX and `prefers-reduced-motion` on every effect. No flash faster than 3 per second.

New assets in `public/assets/opener/`:
- `keyart-night-neon-2400.png`: the same key art recoloured to a night version (violet-to-magenta sky, glowing tower). Same size and framing as `keyart-original-2400.png`, so it lines up pixel for pixel.
- `keyart-spine-leds-mask.png`: soft white mask of the glowing spine and LED dots on the coat (rough; use it as an additive glow, blurred a few px).
- `keyart-tower-mask.png`: white where the orange tower is (a "screen" for a hologram ad).
- Existing: `keyart-original-2400.png`, `keyart-depth.png`, `keyart-character-mask.png`.

## 1. Wake-up intro (first 4 seconds)
- 0.0 s: black. 0.2 s: the spine LEDs ignite from the bottom to the top in a wave (red first, then green, 0.9 s, `power2.out`), using the LED mask as an additive layer. The light spills slightly onto the coat edges.
- 0.9 s: the yellow dawn "powers on" like a neon tube: two quick dips and then full brightness (maximum 3 flashes in one second).
- 1.3 s: camera starts framed so David's HEAD is visible, pushing in from 1.10 to 1.00 over 1.6 s (`expo.out`). Crop anchor near the top of the art on desktop and mobile.
- 1.6 s: the existing title build plays (glyph draws, letters land).
- 2.4 s: the tower screen turns on: using the tower mask as a clip, scroll katakana and `1 - 2 JAN 2027` upward in a screen-blended layer at about 60 percent opacity.
- 3.0 s: a flying vehicle crosses the scene between the far buildings and the character (use the depth map and character mask so David correctly covers it), with a light trail.
- 3.5 s: the countdown bar slides up. Idle loops begin (items 5 and 6).

## 2. Dawn vs Night lens (the interactive hook)
- A circular lens (radius about 180 px, spring-follow) shows `keyart-night-neon-2400.png` inside the dawn scene, with a thin cyan ring and the cursor label `SCAN`.
- Press and hold: the lens grows until it fills the screen and the whole opener becomes Night (a wipe, 0.8 s). Release: it returns to Dawn.
- Mobile: touch-drag moves the lens. Keyboard: `N` toggles Night. Reduced motion: a simple toggle button.
- Sound on: a low sweep as the lens grows.

## 3. Scroll descent into the city
- Pin the opener for about 90 vh of scroll. As the user scrolls, the camera tilts DOWN along the spine (the spine glow acts as a guide line), the sky cross-fades from Dawn to Night, the tower lights up and the pixel-mosaic dissolve (already specified) carries into the Night City map.
- When the map arrives, its neon signs ignite one by one (60 ms stagger).

## 4. Living spine and hold-to-JACK-IN
- The spine LEDs brighten near the cursor (radial boost on the mask) and hum if sound is on.
- JACK IN is press-and-hold: a ring charges over 0.8 s. At completion: warp jump into the Night City map. On mobile, vibrate briefly (`navigator.vibrate(30)`) if allowed.

## 5. Realism layer (subtle, one shader pass)
- Depth of field using the depth map: far layers 0 to 1.5 px blur. Rack focus on load: the face goes from soft to sharp in 0.8 s. Hovering the far buildings shifts focus briefly.
- Handheld sway: plus or minus 1.5 px at about 0.3 Hz.
- Film grain about 4 percent, chromatic aberration up to 1.5 px at the edges, a gentle vignette.
- One light-leak streak sweeps across once at about 4 s.
- Dust motes and embers (about 40, size by depth), faint heat haze above the rooftops (small noise displacement on the far layer).

## 6. Sound (only if the user chose "Enter with sound")
- Low city ambience loop, soft rain, a spine hum that rises as the pointer gets close, small UI ticks. Use CC0 or properly licensed audio and list sources in the README. Never autoplay before the gate choice.

## 7. Quality and performance
- The source art is small. Ask me for a higher-resolution version (3840 px wide or more) or upscale with an anime upscaler. Do not ship a blurry opener.
- One WebGL pass, DPR capped at 1.5, pause when off screen or the tab is hidden. If WebGL fails or the device is low-end, use `keyart-opener.mp4/.webm` (reduced motion: the poster).

## 8. Report back
Send desktop (1440) and mobile (390) screenshots at 0.5 s, 1.2 s, 2.5 s and 5 s of the intro, the lens at small and full size, a mid-scroll frame of the descent, and the measured frame rate on desktop. Then stop for review.
