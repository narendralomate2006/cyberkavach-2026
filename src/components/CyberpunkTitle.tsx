import React, { useEffect, useState } from 'react';
import { useAppState } from '../context/AppStateContext';

interface CyberpunkTitleProps {
  text?: string;
  subText?: string;
  katakana?: string;
  editionBadge?: string;
  variant?: 'dawn' | 'dark';
  slamOnMount?: boolean;
  showDrips?: boolean;
  showMosaicBottom?: boolean;
  mosaicProgress?: number; // 0..1 scroll dissolve
  sizeClass?: string;
  className?: string;
  onSlamStage?: (stage: 'pre' | 'mid' | 'settled') => void;
}

const MOSAIC_CELLS = [
  { w: 26, h: 7, dx: 0, col: '#06141C' },
  { w: 18, h: 6, dx: 4, col: '#00F0FF' },
  { w: 30, h: 8, dx: -2, col: '#FF2E88' },
  { w: 14, h: 5, dx: 6, col: '#0CFF0E' },
  { w: 24, h: 7, dx: 0, col: '#00F0FF' },
  { w: 20, h: 6, dx: 3, col: '#06141C' },
];

// Official CyberKavach Edgerunner rune path (viewBox 0 0 152 314)
const GLYPH_B_PATH =
  'M 69.0 10.0 L 71.0 10.0 L 74.0 15.0 L 77.0 37.0 L 86.0 135.0 L 85.0 153.0 L 88.0 159.0 L 104.0 174.0 L 120.0 185.0 L 125.0 192.0 L 134.0 193.0 L 139.0 198.0 L 140.0 202.0 L 143.0 203.0 L 140.0 219.0 L 136.0 222.0 L 125.0 219.0 L 122.0 225.0 L 120.0 225.0 L 120.0 227.0 L 118.0 227.0 L 108.0 238.0 L 109.0 243.0 L 112.0 245.0 L 123.0 265.0 L 133.0 277.0 L 136.0 288.0 L 131.0 288.0 L 128.0 280.0 L 94.0 238.0 L 95.0 233.0 L 118.0 211.0 L 118.0 203.0 L 111.0 197.0 L 102.0 196.0 L 101.0 192.0 L 96.0 187.0 L 90.0 187.0 L 87.0 203.0 L 88.0 241.0 L 83.0 270.0 L 84.0 291.0 L 78.0 295.0 L 76.0 305.0 L 75.0 272.0 L 77.0 265.0 L 75.0 208.0 L 69.0 167.0 L 31.0 140.0 L 27.0 141.0 L 25.0 161.0 L 23.0 160.0 L 23.0 141.0 L 19.0 139.0 L 18.0 151.0 L 16.0 152.0 L 15.0 150.0 L 15.0 136.0 L 10.0 129.0 L 12.0 120.0 L 26.0 117.0 L 36.0 112.0 L 47.0 106.0 L 51.0 102.0 L 51.0 99.0 L 39.0 90.0 L 29.0 78.0 L 13.0 67.0 L 10.0 63.0 L 10.0 59.0 L 13.0 58.0 L 13.0 56.0 L 26.0 56.0 L 43.0 47.0 L 66.0 43.0 L 68.0 37.0 L 67.0 26.0 L 69.0 11.0 Z M 64.0 59.0 L 53.0 65.0 L 34.0 68.0 L 34.0 71.0 L 39.0 75.0 L 41.0 81.0 L 60.0 98.0 L 69.0 96.0 L 70.0 90.0 L 70.0 67.0 L 68.0 59.0 L 65.0 59.0 Z M 67.0 109.0 L 57.0 111.0 L 47.0 117.0 L 44.0 123.0 L 38.0 127.0 L 38.0 130.0 L 45.0 136.0 L 52.0 137.0 L 66.0 144.0 L 68.0 147.0 L 72.0 145.0 L 70.0 112.0 L 68.0 109.0 Z';

/**
 * Reusable Cyberpunk 2077-styled skewed, cyan-beveled heading for sections & event titles.
 */
export const CyberHeading: React.FC<{
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  sizeClass?: string;
  accent?: 'yellow' | 'white';
  className?: string;
}> = ({
  children,
  as: Tag = 'h2',
  sizeClass = 'text-3xl sm:text-5xl',
  accent = 'yellow',
  className = '',
}) => {
  return (
    <Tag
      className={`cyber-title ${sizeClass} ${className}`}
      style={accent === 'white' ? { color: '#FFFFFF' } : undefined}
    >
      {children}
    </Tag>
  );
};

/**
 * Cyberpunk 2077-styled razor-brush wordmark & circuit-trace "2 0 2 6" lockup.
 */
export const CyberpunkTitle: React.FC<CyberpunkTitleProps> = ({
  text = 'CYBERKAVACH',
  subText = '2 0 2 6',
  katakana = 'サイバーカヴァチ • 2026',
  editionBadge = 'PCCOE EDITION',
  variant = 'dark',
  slamOnMount = false,
  showDrips = false,
  showMosaicBottom = false,
  mosaicProgress = 0,
  sizeClass = 'text-[clamp(36px,6.2vw,96px)]',
  className = '',
  onSlamStage,
}) => {
  const { fxPaused, reducedMotion } = useAppState();
  const [slamPhase, setSlamPhase] = useState<'pre' | 'mid' | 'settled'>(
    slamOnMount && !fxPaused && !reducedMotion ? 'pre' : 'settled'
  );
  const [shaking, setShaking] = useState(false);
  const [glitch2026, setGlitch2026] = useState(false);

  useEffect(() => {
    if (!slamOnMount || fxPaused || reducedMotion) {
      setSlamPhase('settled');
      onSlamStage?.('settled');
      return;
    }

    setSlamPhase('pre');
    onSlamStage?.('pre');

    const tMid = window.setTimeout(() => {
      setSlamPhase('mid');
      onSlamStage?.('mid');
    }, 80);

    const tShake = window.setTimeout(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 120);
    }, 520);

    const tSettled = window.setTimeout(() => {
      setSlamPhase('settled');
      onSlamStage?.('settled');
    }, 860);

    return () => {
      window.clearTimeout(tMid);
      window.clearTimeout(tShake);
      window.clearTimeout(tSettled);
    };
  }, [slamOnMount, fxPaused, reducedMotion]);

  useEffect(() => {
    if (fxPaused || reducedMotion) return;
    const id = window.setInterval(() => {
      setGlitch2026(true);
      window.setTimeout(() => setGlitch2026(false), 140);
    }, 4800);
    return () => window.clearInterval(id);
  }, [fxPaused, reducedMotion]);

  const isDawn = variant === 'dawn';
  const isHeroLockup = text.toUpperCase() === 'CYBERKAVACH';

  const [wordmarkHovered, setWordmarkHovered] = useState(false);

  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        transform: shaking ? 'translate3d(4px, -3px, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 60ms linear',
      }}
    >
      {/* Pre-title corner badge: separated green rune emblem + demoted katakana kick */}
      {katakana && (
        <div className="mb-1.5 flex items-center gap-2 opacity-75">
          <svg
            viewBox="0 0 152 314"
            className="w-4 h-7 shrink-0 text-[#0CFF0E]"
            aria-hidden="true"
          >
            <path d={GLYPH_B_PATH} fill="currentColor" fillRule="evenodd" />
          </svg>
          <span className="font-jp text-xs font-semibold tracking-[0.14em] px-2 py-0.5 bg-[#050608]/65 text-[#00F0FF]/80 border border-white/10">
            {katakana}
          </span>
        </div>
      )}

      {/* Main Wordmark */}
      <div
        onMouseEnter={() => setWordmarkHovered(true)}
        onMouseLeave={() => setWordmarkHovered(false)}
        className="slice-hover-wrap relative inline-block w-full"
        style={{
          transform:
            slamPhase === 'pre'
              ? 'scale(1.18) translateY(-12px)'
              : slamPhase === 'mid'
                ? 'scale(1.02) translateY(0)'
                : 'scale(1) translateY(0)',
          opacity: slamPhase === 'pre' ? 0 : 1,
          transition:
            fxPaused || reducedMotion
              ? 'none'
              : 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease',
        }}
      >
        {isHeroLockup ? (
          <h1 className="m-0 leading-none w-full">
            <img
              src="./assets/logo/cyberkavach-brush-wordmark.webp"
              alt="CYBERKAVACH"
              width={1123}
              height={120}
              draggable={false}
              className="w-full h-[54px] sm:h-auto object-fill sm:object-contain max-w-full select-none block transition-all duration-150 ease-out"
              style={{
                filter:
                  wordmarkHovered && !fxPaused && !reducedMotion
                    ? 'drop-shadow(3px 2px 0px rgba(255,46,136,0.75)) drop-shadow(0 0 12px rgba(255,236,0,0.28))'
                    : 'drop-shadow(0 0 8px rgba(255,236,0,0.16))',
              }}
            />
          </h1>
        ) : (
          <div className="relative inline-block max-w-full">
            <h2 className={`cyber-title whitespace-normal sm:whitespace-nowrap break-words ${sizeClass}`}>
              {text}
            </h2>
          </div>
        )}

        {/* Style C Spray Drips (QuestCon CTF) */}
        {showDrips && !fxPaused && !reducedMotion && (
          <div aria-hidden="true" className="absolute -bottom-3 left-[16%] right-[10%] flex justify-around pointer-events-none">
            {[14, 22, 12, 18].map((h, i) => (
              <span
                key={i}
                className="fx-spray-drip w-[3px] rounded-b-full bg-[#0CFF0E]"
                style={{ height: `${h}px`, animationDelay: `${i * 0.55}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Heavy "2026" Ribbon with Circuit Trace + Chamfered Edition HUD Tag */}
      {(subText || editionBadge) && (
        <div className="mt-2.5 sm:mt-2 flex flex-nowrap items-start gap-2 sm:gap-3.5">
          {subText && (
            <div className="relative inline-flex flex-col items-start shrink-0">
              <span
                className={`${glitch2026 ? 'font-glitch' : 'font-display'} h-[28px] sm:h-[38px] inline-flex items-center px-2.5 sm:px-3.5 text-sm sm:text-2xl font-black italic leading-none tracking-[0.12em] whitespace-nowrap ${
                  isDawn
                    ? 'bg-[#0B1520] text-[#00F0FF] border border-[#00F0FF]/55 shadow-[2px_2px_0_#FF2E88,inset_0_0_10px_rgba(0,240,255,0.14)]'
                    : 'bg-[#0B1520]/90 text-[#00F0FF] border border-[#00F0FF]/45 shadow-[2px_2px_0_rgba(255,46,136,0.75)]'
                }`}
                style={{ transform: 'skewX(-12deg)' }}
              >
                {subText}
              </span>
              <svg
                viewBox="0 0 180 10"
                className="w-20 sm:w-36 h-2 sm:h-2.5 mt-1"
                aria-hidden="true"
              >
                <line x1="0" y1="5" x2="180" y2="5" stroke="#00F0FF" strokeWidth="1.5" />
                <circle cx="24" cy="5" r="2.5" fill="#06141C" stroke="#00F0FF" strokeWidth="1.5" />
                <circle cx="88" cy="5" r="2.5" fill="#FF2E88" />
                <circle cx="152" cy="5" r="2.5" fill="#06141C" stroke="#00F0FF" strokeWidth="1.5" />
              </svg>
            </div>
          )}

          {editionBadge && (
            <span
              className={`h-[28px] sm:h-[38px] inline-flex items-center font-mono-hud text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] whitespace-nowrap shrink-0 ${
                isDawn
                  ? 'bg-[#facc15] text-[#050608] p-[2px]'
                  : 'bg-[#0B1520]/90 text-white border border-white/40 px-2.5 sm:px-3.5'
              }`}
              style={
                isDawn
                  ? {
                      clipPath:
                        'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
                    }
                  : undefined
              }
            >
              <span
                className={
                  isDawn
                    ? 'h-full inline-flex items-center px-2.5 sm:px-3 border border-[#050608]/85'
                    : 'inline-flex items-center'
                }
                style={
                  isDawn
                    ? {
                        clipPath:
                          'polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)',
                      }
                    : undefined
                }
              >
                {editionBadge}
              </span>
            </span>
          )}
        </div>
      )}

      {/* Compact Pixel-Mosaic Dissolve */}
      {showMosaicBottom && (
        <div
          aria-hidden="true"
          className="mt-1.5 flex flex-wrap gap-1.5 pointer-events-none"
          style={{
            opacity: Math.min(1, 0.35 + mosaicProgress * 0.9),
            transform: `translateY(${mosaicProgress * 20}px)`,
          }}
        >
          {MOSAIC_CELLS.map((cell, i) => (
            <span
              key={i}
              style={{
                width: `${cell.w}px`,
                height: `${cell.h}px`,
                backgroundColor: cell.col,
                transform: `translate(${cell.dx + mosaicProgress * (i % 2 === 0 ? -12 : 12)}px, ${mosaicProgress * (6 + (i % 3) * 8)}px)`,
                transition: 'transform 120ms ease-out',
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
