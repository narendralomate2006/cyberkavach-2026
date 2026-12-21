# V4 step 2: Cruise Night City, a scrollable 3D avenue (paste into Antigravity)

Replace the current city MAP (a still street image with floating event signs) with the "Cruise Night City" experience from my older site: a 3D avenue you glide down, with one zone per event and an info card for the current zone. Keep the event SCENE (the stage with the guide character) as it is: `ENTER LOCATION` leads into it, and Back returns to the same zone.

## 1. What to build (the mechanics I want)
- A pinned section titled `CRUISE NIGHT CITY` (brush style from step 1) with the kicker `SCROLLABLE 3D AVENUE // SECTOR-07`.
- A framed 3D viewport. The camera glides down a straight avenue as the user scrolls: **scroll to glide, drag to look, click to enter**.
- Nine zones along the avenue, one per event, in this order: 01 Inauguration, 02 School Session, 03 College Session, 04 Linux, 05 Speaker Session, 06 QuestCon CTF, 07 Escape Room, 08 OWASP Got Talent, 09 Valedictory. Names and district names come from `src/data/events.ts`.
- HUD: top-left zone tag `ZONE 03/09 // {district}`; top-right `AVENUE DEPTH 03/09` with a progress bar; a bottom strip of 9 tabs (number plus a short name, never truncated: use abbreviations with a tooltip for the full name); a card at the bottom right.
- Card: `GIG 03 // DAY n`, the guide's head (cropped from the sharp character) with name, the event title (brush style), one line of pitch, a yellow `ENTER LOCATION` button, and previous and next arrows. It slides in with the zone's accent colour. Show only known fields (no "Details soon" per field).

## 2. Motion
- Scroll progress maps to the camera position along the avenue with damping (lerp about 0.08). The section pins for about 280 vh on desktop and 220 vh on mobile. When scrolling stops for 250 ms, ease to the nearest zone so the card lines up with its landmark.
- Drag to look: yaw up to plus or minus 22 degrees, pitch up to plus or minus 7 degrees, springing back. Slight handheld sway. Pointer parallax.
- Tabs, arrow keys and the card arrows jump to a zone (1 s glide). `Enter` or clicking a landmark enters the zone.
- Enter: the camera dollies into the landmark's door (0.9 s) with the yellow film-burn wipe, then the stage SCENE opens.

## 3. The look (fix what was weak in my old version)
The old version was good in spirit but too dark and sparse, with stray white dots floating around. Keep the neon-outline look, and add:
- Flat two-tone building fills (dark teal, three values) with a glowing neon edge outline (inverted hull or edge lines), so they read as buildings, not just lines.
- Windows: instanced quads with random lit states and flicker. Signs, banners, billboards, a few holograms and steam vents.
- Wet road with a soft mirrored reflection, lane markings, light fog (`FogExp2` plus a few soft fog planes), rain, traffic light streaks and one or two flying vehicles with trails.
- A bright focal light at each landmark so every zone has a clear glow.
- At the far end of the avenue, use the existing illustrated Night City street image as a horizon billboard (with slight parallax). The last zone opens toward a Yellow Dawn sky.
- No random white dots. No empty black voids: every zone has dense signage on both sides.

Landmarks (flat toon style, each a different silhouette and accent colour):
01 Gate Opening: a monumental neon gate arch with holographic curtains (yellow and cyan).
02 Rookie Academy: a campus block with lit classroom windows and a binary-rain sign (cyan and yellow).
03 Campus Net: stacked server towers joined by glowing cables (cyan).
04 Root Access: a tower with a giant terminal screen showing a blinking `$ _` (green).
05 Signal Tower: a tall antenna mast with expanding broadcast rings (purple).
06 The Grid (flagship, largest): a grid-lit arena with a data-tunnel entrance (cyan and magenta).
07 Lockdown: a vault-door building with red hazard stripes (red).
08 Afterlife Stage: a club with stage lights and an equaliser facade (pink).
09 Last Transmission: the avenue opens to a yellow dawn skyline (yellow).

## 4. Tech and fallbacks
- React Three Fiber with instancing (`InstancedMesh`) for buildings, windows and rain. DPR cap 1.5, under 150 draw calls, 55 fps or more on a mid-range laptop, paused when off screen or the tab is hidden, lazy loaded.
- Below 768 px, with `prefers-reduced-motion`, or without WebGL: a 2D version, a horizontal scroll-snap strip of the nine zone cards over the illustrated street image, with the same card, tabs and `ENTER LOCATION` behaviour.
- Respect Pause FX. Everything keyboard accessible: tabs, arrows, Enter, Escape. The 3D canvas is decorative and the tabs and card carry the labels.
- Remove the old map component and its code from the build.

## 5. Report back
Desktop (1440) and mobile (390) screenshots of three zones (including QuestCon CTF), the card at two zones, the dive into a landmark, and the 2D fallback. Report FPS, draw calls and bundle size. Then stop for review.
