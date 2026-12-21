# V4 step 3: unique contact page, "The Fixer's Booth" (paste into Antigravity)

Replace the plain contact section with an interactive scene: a neon-lit fixer's booth. Maine (the crew leader, from the sharp characters) stands behind a counter as the fixer. Every contact channel is a glowing data shard on the counter. Use `src/data/channels.ts` for all channels. Hide any channel with no URL (for example Medium until I provide a public link).

## 1. Scene
- Desktop: a full-viewport scene. Backdrop `public/assets/contact/contact-booth-bg.webp` (I will provide it; until then use the night-neon avenue poster, blurred, with a CSS neon sign `COMMS`). Maine large at left-centre, cropped at the belt by the counter (use the existing character compositing: rim light, reflection, grade). A counter bar in the foreground with the shards on it. A shard reader device at the right. Ambient life: rain on the window, a flickering neon sign, steam, a slow scanline. All stop with Pause FX.
- Mobile: Maine at the top, a horizontal tray of shards you tap, a bottom sheet for the decoded card.

## 2. Interactions
1. **Data shards.** Primary shards: Discord, WhatsApp channel, Instagram, LinkedIn, Email. A second shelf: Substack, Medium, chapter website, WhatsApp group. Drag a shard into the reader (or click it): a scan line runs, the shard glitches, and the reader shows a contact card with the channel name, a one-line description, `OPEN` and `COPY` buttons. Maine says a short line (typed out, blip if sound is on). Keyboard: Tab to a shard, Enter inserts it.
2. **Maine talks.** Click her for a random original line (list in `src/data/fixerLines.ts`, written in the site's voice, editable).
3. **Send a signal.** A console with name and message fields. While typing, the message visually scrambles into hex ("encrypted"). `TRANSMIT` opens a Gmail web-compose link (and a `mailto:` fallback) to `owasp@pccoepune.org` with the subject `CyberKavach 2026 enquiry` and the text prefilled, plus a Copy email button. No backend.
4. **Dead-drop map.** A small neon city map with a pulsing marker on the PCCOE campus and a `NAVIGATE` button to the Google Maps link in `config.ts`.
5. **Scan to jack in.** A neon-styled QR code generated in the browser (the `qrcode` package) for the WhatsApp channel by default, with tabs for Discord and Instagram, and a `DOWNLOAD PNG` button for posters.
6. Sound (only if enabled): a dial tone and blips when inserting a shard, a soft hum in the reader.

## 3. Rules
- All links `target="_blank" rel="noopener noreferrer"` with aria-labels. Never show a personal email. Never show a placeholder for an unknown channel.
- The WhatsApp group is an open invite: show it on the second shelf, with the WhatsApp channel as the main call to action.
- Keep a compact FAQ below the booth (accordion), and the footer unchanged.
- Reduced motion: no rain or flicker, shards open on click, Maine static.

## 4. Report back
Desktop (1440) and mobile (390) screenshots of: the booth at rest, a shard in the reader with the decoded card, the send-a-signal console, the QR panel. Then stop for review.
