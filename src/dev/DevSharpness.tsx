import React, { useEffect, useState } from 'react';
import { CHARACTER_ASSETS } from '../data/assets';
import { CharacterLayer } from '../components/CharacterLayer';

import oldDavid1600 from './old-characters/david-1600.webp';
import oldLucy1600 from './old-characters/lucy-1600.webp';
import oldMaine1600 from './old-characters/maine-1600.webp';
import oldRebecca1600 from './old-characters/rebecca-1600.webp';

type CharKey = 'david' | 'lucy' | 'maine' | 'rebecca';

const OLD_FILES: Record<CharKey, string> = {
  david: oldDavid1600,
  lucy: oldLucy1600,
  maine: oldMaine1600,
  rebecca: oldRebecca1600,
};

// Approximate normalized face bounding box [x, y, w, h] for each character sprite
const FACE_CROPS: Record<CharKey, [number, number, number, number]> = {
  david: [0.33, 0.05, 0.34, 0.24],
  lucy: [0.34, 0.04, 0.32, 0.22],
  maine: [0.34, 0.04, 0.32, 0.22],
  rebecca: [0.33, 0.06, 0.34, 0.24],
};

interface MetricRow {
  id: CharKey;
  beforeLaplacian: number;
  afterLaplacian: number;
  ratio: number;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function computeFaceLaplacianVariance(
  img: HTMLImageElement,
  crop: [number, number, number, number],
  targetHeightPx: number,
  extraBlurPx = 0
): number {
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const fullW = Math.round(targetHeightPx * aspect);
  const fullH = targetHeightPx;

  const cw = Math.max(32, Math.round(fullW * crop[2]));
  const ch = Math.max(32, Math.round(fullH * crop[3]));

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;

  if (extraBlurPx > 0) {
    ctx.filter = `blur(${extraBlurPx}px)`;
  }

  const sx = img.naturalWidth * crop[0];
  const sy = img.naturalHeight * crop[1];
  const sw = img.naturalWidth * crop[2];
  const sh = img.naturalHeight * crop[3];
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

  const { data } = ctx.getImageData(0, 0, cw, ch);
  const gray = new Float32Array(cw * ch);
  for (let i = 0; i < cw * ch; i++) {
    const p = i * 4;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  let sum = 0;
  let sumSq = 0;
  let count = 0;
  for (let y = 1; y < ch - 1; y++) {
    for (let x = 1; x < cw - 1; x++) {
      const idx = y * cw + x;
      const lap =
        4 * gray[idx] -
        gray[idx - 1] -
        gray[idx + 1] -
        gray[idx - cw] -
        gray[idx + cw];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }
  if (!count) return 0;
  const mean = sum / count;
  return sumSq / count - mean * mean;
}

export const DevSharpness: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricRow[]>([]);
  const [dpr, setDpr] = useState<number>(
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  );

  useEffect(() => {
    let cancelled = false;
    setDpr(window.devicePixelRatio || 1);

    (async () => {
      const keys: CharKey[] = ['david', 'lucy', 'maine', 'rebecca'];
      const targetH = Math.round(510 * Math.min(window.devicePixelRatio || 1, 2));
      const rows: MetricRow[] = [];

      for (const k of keys) {
        const [oldImg, newImg] = await Promise.all([
          loadImg(OLD_FILES[k]),
          loadImg(CHARACTER_ASSETS[k].desktopWebp),
        ]);
        // Old render also had 0.3px CSS blur on front characters
        const before = computeFaceLaplacianVariance(oldImg, FACE_CROPS[k], targetH, 0.3);
        const after = computeFaceLaplacianVariance(newImg, FACE_CROPS[k], targetH, 0);
        rows.push({
          id: k,
          beforeLaplacian: Number(before.toFixed(2)),
          afterLaplacian: Number(after.toFixed(2)),
          ratio: Number((after / Math.max(0.01, before)).toFixed(2)),
        });
      }

      if (!cancelled) {
        setMetrics(rows);
        (window as unknown as Record<string, unknown>).__SHARPNESS_METRICS__ = {
          dpr: window.devicePixelRatio || 1,
          rows,
        };
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] text-[#EEF2F6] p-6 sm:p-10 space-y-8">
      <header className="border-b border-white/15 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-widest">
            DEV ONLY &bull; #/dev/sharpness
          </div>
          <h1 className="font-display text-3xl text-[#FCEE0A] uppercase mt-1">
            Character Sharpness Verification (DPR: {dpr})
          </h1>
        </div>
        <a
          href="#/"
          className="px-4 py-2 border border-[#00F0FF]/50 font-mono-hud text-xs text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#050608]"
        >
          BACK TO SITE
        </a>
      </header>

      {/* Laplacian Variance Metrics Table */}
      <section className="panel-hud p-4 overflow-x-auto">
        <h2 className="font-mono-hud text-xs text-[#FCEE0A] uppercase tracking-wider mb-3">
          Face Crop Laplacian Variance (Target &ge; 2.0x)
        </h2>
        <table className="w-full text-left font-mono-hud text-sm border-collapse">
          <thead>
            <tr className="border-b border-white/15 text-[#A6B4C4] text-xs uppercase">
              <th className="py-2 pr-4">Character</th>
              <th className="py-2 pr-4">Old (Processed + 0.3px Blur)</th>
              <th className="py-2 pr-4">New (Sharp + Zero Blur)</th>
              <th className="py-2">Improvement Ratio</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((m) => (
              <tr key={m.id} className="border-b border-white/10">
                <td className="py-2 pr-4 uppercase text-white font-bold">{m.id}</td>
                <td className="py-2 pr-4 text-[#A6B4C4]">{m.beforeLaplacian}</td>
                <td className="py-2 pr-4 text-[#0CFF0E] font-bold">{m.afterLaplacian}</td>
                <td className="py-2 text-[#FCEE0A] font-bold">{m.ratio}x</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Side-by-Side Real Size Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {(['david', 'lucy', 'maine', 'rebecca'] as CharKey[]).map((key) => {
          const char = CHARACTER_ASSETS[key];
          return (
            <div key={key} className="panel-plate border border-white/15 p-4 space-y-3">
              <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-widest">
                {char.displayName} &bull; Real On-Screen Height (510px)
              </div>
              <div className="grid grid-cols-2 gap-4 items-end bg-[#080B10] p-4 border border-white/10">
                <div className="flex flex-col items-center">
                  <span className="font-mono-hud text-xs text-[#FF2E88] mb-2">
                    BEFORE (OLD + BLUR)
                  </span>
                  <div className="h-[510px] flex items-end justify-center">
                    <img
                      src={OLD_FILES[key]}
                      alt={`${char.displayName} old`}
                      className="h-full w-auto object-contain"
                      style={{ filter: 'blur(0.3px)' }}
                    />
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-mono-hud text-xs text-[#0CFF0E] mb-2">
                    AFTER (SHARP)
                  </span>
                  <CharacterLayer
                    character={char}
                    mood="night-neon"
                    rimSide="left"
                    depth="front"
                    heightClass="h-[510px]"
                    showHoverTag={false}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DevSharpness;
