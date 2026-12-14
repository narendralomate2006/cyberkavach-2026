# CyberKavach 2026: Antigravity pack

Everything is already renamed and placed where the prompt expects it.

## What is inside

```
cyberkavach-pack/
  README-START-HERE.md            <- this file
  1-prompt/
    PROMPT-for-antigravity.md     <- the full build prompt (paste into Antigravity)
    antigravity-first-message.md  <- the short first message to send with it
  2-fill-in/
    event-details-TEMPLATE.md     <- you fill this in BEFORE you start
  3 (the assets) -> public/assets/   <- drop this folder into the project as it is
    characters/original/          lucy, rebecca, maine, david (originals)
    characters/cutout-draft/      rough transparent versions (drafts, check the edges)
    logo/                         glyph-green-original.png, glyph-green-transparent.png
    reference/                    david-keyart-style-reference.png (style reference)
    video/
      splash.mp4 / .webm / -poster.jpg   default splash (copy of Gemini A, the night avenue)
      gemini/                            A night avenue, B yellow skyline, C data tunnel
      fallback-procedural/               same three, made by code: exact loops, no corner mark
  4-extras/
    video-prompts-for-gemini.md   <- the three Gemini prompts, to make more clips
    compare-videos-checklist.md   <- how to choose the winning splash
```

## Do these in order

1. **Fill in** `2-fill-in/event-details-TEMPLATE.md` with the real event details. Anything you leave blank will show as "Details soon" on the site. Do not guess.
2. **Create the project folder** in Antigravity and copy the whole `public/` folder from this pack into it (so the files end up at `public/assets/...`).
3. **Attach** the filled-in event details file and open `1-prompt/PROMPT-for-antigravity.md`.
4. **Send** the message from `1-prompt/antigravity-first-message.md`, then paste the full prompt.
5. **Phases 1 to 3:** let it build the foundation, process the assets, and build the splash. Open the splash and check it with `?video=` (see the compare checklist).
6. **Phase 4 (hero and characters): stop and review.** Look at desktop and mobile screenshots. If the characters look pasted, ask it to re-apply section 5 item by item.
7. **Phases 5 to 9:** continue. In Phase 9 delete the clips you do not use.

## Things to know

- **Character cutouts are drafts.** Lucy was already transparent. Rebecca, Maine and David were cut out automatically from white backgrounds, so check edges at zoom. The prompt tells Antigravity to redo any that have halos. Better results need higher-resolution art. The images are small (about 200 to 420 px tall).
- **Sparkle mark.** The Gemini clips have a small sparkle mark in the bottom-right corner. The prompt tells Antigravity to keep a bottom bar over it rather than crop the video. The fallback clips have no mark.
- **Credit.** The characters and glyph belong to Studio Trigger and CD Projekt Red. The footer carries a fan-tribute credit. Check with your faculty coordinator before putting them next to paid sponsor logos.
- **Not included.** Still backdrop images (the prompt has the text for them), sound files, sponsor logos, and real event details. The ByteMe CTF site was never analysed because no recording of it was shared.
