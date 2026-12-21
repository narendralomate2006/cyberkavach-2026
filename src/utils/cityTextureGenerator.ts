import * as THREE from 'three';
import type { CyberEvent } from '../data/events';

const textureCache = new Map<string, THREE.CanvasTexture>();

const DAY1_SLUGS = new Set([
  'inauguration',
  'school-session',
  'college-session',
  'linux',
  'speaker-session',
]);

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy = 4,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = Math.max(1, Math.min(16, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a cached procedural apartment window grid texture in a muted cyberpunk night palette.
 */
export function getApartmentWindowTexture(variant: number, anisotropy = 4): THREE.CanvasTexture {
  const key = `apt-muted-${variant}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Dark slate-indigo facade base
    ctx.fillStyle = '#060B16';
    ctx.fillRect(0, 0, 256, 512);

    const cols = 6;
    const rows = 14;
    const padX = 14;
    const padY = 16;
    const cellW = (256 - padX * 2) / cols;
    const cellH = (512 - padY * 2) / rows;
    // Muted cyberpunk night tones so street-level billboards stay the clear focal point
    const palette = ['#214563', '#2B5B6C', '#6A5328', '#334C6E', '#4F2848'];

    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = '#091122';
      ctx.fillRect(0, padY + r * cellH - 3, 256, 3);

      for (let c = 0; c < cols; c++) {
        const seed = (variant * 97 + r * 31 + c * 17) % 100;
        const x = padX + c * cellW + 4;
        const y = padY + r * cellH + 5;
        const w = cellW - 8;
        const h = cellH - 11;

        if (seed < 56) {
          ctx.fillStyle = '#0B1324';
          ctx.fillRect(x, y, w, h);
        } else {
          const col = palette[(seed + variant) % palette.length];
          ctx.fillStyle = col;
          ctx.globalAlpha = seed > 88 ? 0.72 : 0.45;
          ctx.fillRect(x, y, w, h);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  const tex = finalizeTexture(canvas, anisotropy, 1, 1);
  textureCache.set(key, tex);
  return tex;
}

const SIGN_TITLES = [
  'サイバー07',
  'OWASP',
  'NETRUN',
  'KAVACH26',
  'BREACH',
  'SECTOR07',
];

/**
 * Generates a cached vertical cyber signage strip texture with safe padding.
 */
export function getVerticalSignTexture(
  variant: number,
  accentHex: string,
  anisotropy = 4
): THREE.CanvasTexture {
  const key = `vsign-${variant}-${accentHex}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, 192, 768);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, 176, 752);

    const label = SIGN_TITLES[variant % SIGN_TITLES.length];
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const chars = label.split('');
    const topPad = 76;
    const usableH = 768 - topPad * 2;
    const step = usableH / Math.max(1, chars.length - 1);
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 96, topPad + idx * step);
    });
  }

  const tex = finalizeTexture(canvas, anisotropy, 1, 1);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates a high-res (1024x512) cached billboard texture driven directly from the CyberEvent object,
 * with safe inner padding and auto-fitted title/subtitle so no text is ever truncated or clipped.
 */
export function getEventBillboardTexture(ev: CyberEvent, anisotropy = 4): THREE.CanvasTexture {
  const key = `billboard-v2-${ev.slug}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const pad = 56;
    const maxTextW = 1024 - pad * 2;
    const dayLabel = DAY1_SLUGS.has(ev.slug) ? 'PHASE 1' : 'PHASE 2';
    const codeText = `GIG 0${ev.order} • ${dayLabel}`;

    ctx.fillStyle = '#050812';
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(0, 240, 255, 0.04)';
    for (let y = 0; y < 512; y += 8) {
      ctx.fillRect(0, y, 1024, 2);
    }

    // Dark outer margin + crisp neon frame
    ctx.strokeStyle = '#020409';
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, 1002, 490);

    ctx.strokeStyle = ev.accentHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(26, 26, 972, 460);

    // Code badge (matches HUD card: GIG 0X // DAY n)
    ctx.fillStyle = ev.accentHex;
    ctx.fillRect(pad, pad, 240, 52);
    ctx.fillStyle = '#050608';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(codeText, pad + 120, pad + 26);

    // District subtitle
    ctx.fillStyle = '#00F0FF';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(ev.districtName.toUpperCase(), pad + 264, pad + 26);

    // Event title (auto-fitted to safe inner width so nothing ever clips)
    const titleUpper = ev.title.toUpperCase();
    let titleSize = 86;
    ctx.font = `bold ${titleSize}px "Russo One", sans-serif`;
    while (ctx.measureText(titleUpper).width > maxTextW && titleSize > 42) {
      titleSize -= 4;
      ctx.font = `bold ${titleSize}px "Russo One", sans-serif`;
    }
    ctx.fillStyle = '#FFEC00';
    ctx.fillText(titleUpper, pad, 232);

    // Event pitch subtitle (from same event object, wrapped/fitted cleanly)
    ctx.fillStyle = '#C8D3E0';
    ctx.font = '26px sans-serif';
    let pitch = ev.pitch;
    while (ctx.measureText(pitch).width > maxTextW && pitch.length > 10) {
      pitch = pitch.slice(0, -4).trimEnd() + '...';
    }
    ctx.fillText(pitch, pad, 342);

    // Bottom action bar
    ctx.fillStyle = ev.accentHex;
    ctx.fillRect(pad, 404, maxTextW, 4);
    ctx.fillStyle = '#8A93A3';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('CLICK TO ENTER LOCATION', pad, 434);
  }

  const tex = finalizeTexture(canvas, anisotropy, 1, 1);
  textureCache.set(key, tex);
  return tex;
}

/** Disposes all cached procedural city textures on unmount. */
export function disposeCityTextureCache(): void {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
