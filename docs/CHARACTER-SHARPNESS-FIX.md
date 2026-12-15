# Character sharpness fix (paste into Antigravity)

The characters look blurry on the site. Two causes: (1) the source art is tiny (185 to 273 px wide) and was enlarged with a plain resize, and (2) effects in the page soften them. This pass fixes both.

## 1. Use the new sharp assets
In `public/assets/characters/sharp/` there are, for each of lucy, rebecca, maine and david:
- `<name>-sharp-master.png`: transparent PNG, enlarged 4x with an anime super-resolution model, cut out at full resolution, white fringes removed. Rebecca's legs are intact.
- `<name>-sharp-1600.webp`: 1600 px tall, for desktop and retina.
- `<name>-sharp-600.webp`: 600 px tall, for phones only.

Replace every use of the old processed character files (`-1600.webp`, `-600.webp`, `-master.png` in `characters/processed/`) with these. Keep the originals. Delete the old processed files from the build. Do not re-process these files (no extra resize, blur or compression).

## 2. Find and remove every blur source
Search the whole codebase and report each file you change:
- Any `filter: blur(...)`, `backdrop-filter`, canvas blur or shader blur applied to a character. Remove them. **Cancel the earlier instruction "add 0.3 to 0.6 px blur so the character matches the backdrop".** Create depth with fog, lower contrast and slightly lower brightness instead, never blur.
- WebGL textures: set `colorSpace = SRGBColorSpace`, `generateMipmaps = true`, `minFilter = LinearMipmapLinearFilter`, `magFilter = LinearFilter`, `anisotropy = renderer.capabilities.getMaxAnisotropy()`. Load the 1600 texture on desktop and on any screen with DPR above 1.5. Use the 600 texture only on phones narrower than 768 CSS px with DPR of 2 or less.
- Resolution rule: the texture height must be at least the displayed CSS height times min(DPR, 2). If a character is shown taller than 800 CSS px, use the master PNG (or tell me, because the source cannot go higher without new art).
- CSS and layout: no non-integer scaling at rest, no `will-change: transform` on large character layers (it rasterises at low resolution), position with whole-pixel `translate3d` values, `image-rendering: auto`, explicit `width` and `height`, and `srcset` with `sizes` so the browser picks an image at least 2x the displayed size.
- Overlays: keep fog, glow blobs, colour-grade tints, grain, chromatic aberration and bloom OFF the character's face and upper body, or at 15 percent opacity or less there. Apply grain and aberration to background layers only. The rim light must be a thin one-sided edge, not a wide halo around the whole figure.
- Reflections and the wet-floor ripple may be soft, but only the reflection, never the character.

## 3. Prove it
Add a dev-only route `#/dev/sharpness` that shows each character at its real on-screen size, at DPR 1 and at DPR 2, next to the old file. Take screenshots. For each character, compute the variance of the Laplacian on a crop of the face before and after, and report the numbers. The target is at least 2 times higher after the fix. Remove the route from the production build.

## 4. Report back
List every blur source you found and removed with file paths, the Laplacian numbers, and desktop (1440, DPR 1 and 2) and mobile (390) screenshots of the hero stage with 3x zoom crops of each face. Then stop for review.
