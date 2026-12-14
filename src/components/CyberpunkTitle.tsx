import React, { useEffect, useId, useState } from 'react';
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

// Official CyberKavach Edgerunner rune path (viewBox 0 0 152 314) used as the stylized "B"
const GLYPH_B_PATH =
  'M 69.0 10.0 L 71.0 10.0 L 74.0 15.0 L 77.0 37.0 L 86.0 135.0 L 85.0 153.0 L 88.0 159.0 L 104.0 174.0 L 120.0 185.0 L 125.0 192.0 L 134.0 193.0 L 139.0 198.0 L 140.0 202.0 L 143.0 203.0 L 140.0 219.0 L 136.0 222.0 L 125.0 219.0 L 122.0 225.0 L 120.0 225.0 L 120.0 227.0 L 118.0 227.0 L 108.0 238.0 L 109.0 243.0 L 112.0 245.0 L 123.0 265.0 L 133.0 277.0 L 136.0 288.0 L 131.0 288.0 L 128.0 280.0 L 94.0 238.0 L 95.0 233.0 L 118.0 211.0 L 118.0 203.0 L 111.0 197.0 L 102.0 196.0 L 101.0 192.0 L 96.0 187.0 L 90.0 187.0 L 87.0 203.0 L 88.0 241.0 L 83.0 270.0 L 84.0 291.0 L 78.0 295.0 L 76.0 305.0 L 75.0 272.0 L 77.0 265.0 L 75.0 208.0 L 69.0 167.0 L 31.0 140.0 L 27.0 141.0 L 25.0 161.0 L 23.0 160.0 L 23.0 141.0 L 19.0 139.0 L 18.0 151.0 L 16.0 152.0 L 15.0 150.0 L 15.0 136.0 L 10.0 129.0 L 12.0 120.0 L 26.0 117.0 L 36.0 112.0 L 47.0 106.0 L 51.0 102.0 L 51.0 99.0 L 39.0 90.0 L 29.0 78.0 L 13.0 67.0 L 10.0 63.0 L 10.0 59.0 L 13.0 58.0 L 13.0 56.0 L 26.0 56.0 L 43.0 47.0 L 66.0 43.0 L 68.0 37.0 L 67.0 26.0 L 69.0 11.0 Z M 64.0 59.0 L 53.0 65.0 L 34.0 68.0 L 34.0 71.0 L 39.0 75.0 L 41.0 81.0 L 60.0 98.0 L 69.0 96.0 L 70.0 90.0 L 70.0 67.0 L 68.0 59.0 L 65.0 59.0 Z M 67.0 109.0 L 57.0 111.0 L 47.0 117.0 L 44.0 123.0 L 38.0 127.0 L 38.0 130.0 L 45.0 136.0 L 52.0 137.0 L 66.0 144.0 L 68.0 147.0 L 72.0 145.0 L 70.0 112.0 L 68.0 109.0 Z';

/**
 * Custom spiked Cyberpunk 2077 razor-brush SVG wordmark for "CYBERKAVACH"
 * replacing the "B" letterform with the CyberKavach Edgerunner glyph logo.
 */
const CyberkavachRazorSvg: React.FC<{
  fill: string;
  bevelColor: string;
  accentColor: string;
  isDawn: boolean;
}> = ({ fill, bevelColor, accentColor, isDawn }) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `ck-slash-${uid}`;

  // Widened spacing around the "B" slot so the CyberKavach rune is a bold, unmistakable centerpiece
  const letterPaths = [
    // C (sweeping top hook + sharp razor lower spike)
    'M 114 36 L 50 36 L 14 86 L 24 114 L 84 114 L 74 130 L 30 130 L 2 170 L 18 152 L 90 152 L 110 122 L 44 122 L 36 92 L 64 56 L 124 56 Z',
    // Y (spiked arms + signature long diagonal razor tail)
    'M 130 56 L 152 56 L 164 96 L 204 48 L 228 22 L 174 116 L 118 182 L 102 186 L 144 120 Z',
    // E (shifted +48px right to give large B-logo breathing room)
    'M 362 56 L 434 56 L 428 74 L 380 74 L 375 92 L 418 92 L 412 108 L 370 108 L 365 128 L 418 128 L 412 146 L 343 146 Z',
    // R
    'M 448 56 L 520 56 L 534 76 L 516 104 L 496 106 L 522 146 L 496 146 L 472 108 L 462 108 L 452 146 L 430 146 Z M 468 72 L 464 92 L 504 92 L 510 72 Z',
    // K
    'M 552 30 L 576 30 L 562 90 L 616 50 L 642 42 L 582 98 L 620 146 L 592 146 L 560 104 L 550 146 L 528 146 Z',
    // A
    'M 672 52 L 700 52 L 716 146 L 692 146 L 689 124 L 652 124 L 638 146 L 616 146 Z M 662 106 L 686 106 L 682 76 Z',
    // V
    'M 722 56 L 746 56 L 756 120 L 796 56 L 820 56 L 758 152 L 738 152 Z',
    // A
    'M 854 52 L 882 52 L 898 146 L 874 146 L 871 124 L 834 124 L 820 146 L 798 146 Z M 844 106 L 868 106 L 864 76 Z',
    // C
    'M 994 56 L 930 56 L 906 92 L 916 146 L 980 146 L 990 126 L 936 126 L 930 92 L 948 74 L 990 74 Z',
    // H
    'M 1012 56 L 1034 56 L 1026 92 L 1070 92 L 1078 56 L 1102 56 L 1082 154 L 1058 154 L 1066 110 L 1022 110 L 1014 146 L 992 146 Z',
  ];

  // Large, unmissable CyberKavach glyph rune acting as the "B"
  const glyphTransform = 'translate(248, 2) skewX(-12) scale(0.84, 0.68)';

  return (
    <svg
      viewBox="0 0 1120 212"
      className="w-full h-auto overflow-visible select-none"
      role="img"
      aria-label="CYBERKAVACH"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1120" height="212" fill="white" />
          <rect x="0" y="77" width="1120" height="2.2" fill="black" />
          <rect x="140" y="103" width="840" height="1.8" fill="black" />
          <rect x="30" y="136" width="1020" height="1.6" fill="black" />
        </mask>
      </defs>

      {/* Magenta subtle top-left razor edge accent */}
      <g transform="translate(-2.5, -1.5)" fill={accentColor} opacity={isDawn ? 0.68 : 0.78}>
        {letterPaths.map((d, i) => (
          <path key={`m-${i}`} d={d} fillRule="evenodd" />
        ))}
        <path d={GLYPH_B_PATH} transform={glyphTransform} fillRule="evenodd" />
      </g>

      {/* Signature Cyan 3D Hard-Cut Bevel Layer */}
      <g transform="translate(5, 5)" fill={bevelColor} mask={`url(#${maskId})`}>
        {letterPaths.map((d, i) => (
          <path key={`c-${i}`} d={d} fillRule="evenodd" />
        ))}
        <path d={GLYPH_B_PATH} transform={glyphTransform} fillRule="evenodd" />
      </g>

      {/* Primary Wordmark Fill Layer */}
      <g fill={fill} mask={`url(#${maskId})`}>
        {letterPaths.map((d, i) => (
          <path key={`f-${i}`} d={d} fillRule="evenodd" />
        ))}
      </g>

      {/* Prominent CyberKavach Glyph acting as "B" */}
      <path
        d={GLYPH_B_PATH}
        transform={glyphTransform}
        fill={isDawn ? '#06141C' : '#0CFF0E'}
        stroke={isDawn ? '#0CFF0E' : '#050608'}
        strokeWidth="4"
        strokeLinejoin="round"
        fillRule="evenodd"
      />
    </svg>
  );
};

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
  const mainColor = accent === 'yellow' ? '#FCEE0A' : '#FFFFFF';
  return (
    <Tag
      className={`font-cyber uppercase leading-[0.95] tracking-wide ${sizeClass} ${className}`}
      style={{
        display: 'inline-block',
        transform: 'skewX(-12deg)',
        color: mainColor,
        WebkitTextStroke: '1px #050608',
        textShadow: '-2px 0 0 #FF2E88, 3px 3px 0 #00F0FF',
      }}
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
  const mainFill = isDawn ? '#06141C' : '#FCEE0A';
  const bevelPrimary = '#00F0FF';
  const bevelAccent = '#FF2E88';
  const isHeroLockup = text.toUpperCase() === 'CYBERKAVACH';

  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        transform: shaking ? 'translate3d(4px, -3px, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 60ms linear',
      }}
    >
      {/* Katakana Kicker */}
      {katakana && (
        <div className="mb-1.5 flex items-center gap-2">
          <span
            className={`font-jp text-xs sm:text-sm font-bold tracking-[0.14em] px-2.5 py-0.5 ${
              isDawn
                ? 'bg-[#06141C] text-[#00F0FF]'
                : 'bg-[#050608]/85 text-[#00F0FF] border border-[#00F0FF]/40'
            }`}
          >
            {katakana}
          </span>
        </div>
      )}

      {/* Main Wordmark */}
      <div
        className="slice-hover-wrap relative inline-block w-full"
        style={{
          transform:
            slamPhase === 'pre'
              ? 'scale(1.28) translateY(-18px)'
              : slamPhase === 'mid'
                ? 'scale(1.03) translateY(0)'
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
            <span className="sr-only">CYBERKAVACH</span>
            <CyberkavachRazorSvg
              fill={mainFill}
              bevelColor={bevelPrimary}
              accentColor={bevelAccent}
              isDawn={isDawn}
            />
          </h1>
        ) : (
          <div className="relative inline-block">
            <div
              aria-hidden="true"
              className={`font-cyber uppercase leading-[0.9] whitespace-nowrap pointer-events-none ${sizeClass}`}
              style={{
                position: 'absolute',
                inset: 0,
                transform: 'skewX(-14deg) translate(4px, 4px)',
                color: bevelPrimary,
              }}
            >
              {text}
            </div>
            <h2
              className={`relative font-cyber uppercase leading-[0.9] whitespace-nowrap ${sizeClass}`}
              style={{
                transform: 'skewX(-14deg)',
                color: mainFill,
                WebkitTextStroke: isDawn ? '1px rgba(255,255,255,0.3)' : '1.5px #050608',
                textShadow: `-2px 0 0 ${bevelAccent}, 2px 2px 0 ${bevelPrimary}`,
              }}
            >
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

      {/* Spaced "2 0 2 6" Numerals with Circuit Trace + Edition Badge */}
      {(subText || editionBadge) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-3 sm:gap-4 pl-1">
          {subText && (
            <div className="relative inline-flex flex-col items-start">
              <span
                className={`${glitch2026 ? 'font-glitch' : 'font-cyber'} text-lg sm:text-2xl font-bold tracking-[0.32em] px-2.5 py-0.5 ${
                  isDawn
                    ? 'bg-[#06141C] text-[#00F0FF] shadow-[3px_3px_0_#FF2E88]'
                    : 'text-[#00F0FF]'
                }`}
                style={{ transform: 'skewX(-12deg)' }}
              >
                {subText}
              </span>
              <svg
                viewBox="0 0 180 10"
                className="w-36 sm:w-44 h-2.5 mt-0.5"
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
              className={`font-mono-hud text-xs font-bold uppercase tracking-[0.18em] px-2.5 py-1 border ${
                isDawn
                  ? 'border-[#06141C] bg-[#EEE702]/95 text-[#06141C]'
                  : 'border-white/50 bg-[#050608]/85 text-white'
              }`}
            >
              {editionBadge}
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
