import React, { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../data/config';

type CountdownDisplayMode = 'dhms' | 'hours' | 'mins';

function computeCountdown(startIso: string, endIso: string) {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  const now = Date.now();
  if (now >= end) return { state: 'ended' as const, d: 0, h: 0, m: 0, s: 0, totalHours: 0, totalMins: 0 };
  if (now >= start) return { state: 'live' as const, d: 0, h: 0, m: 0, s: 0, totalHours: 0, totalMins: 0 };
  const diff = Math.max(0, start - now);
  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.max(0, Math.min(23, Math.floor((totalSec % 86400) / 3600)));
  const m = Math.max(0, Math.min(59, Math.floor((totalSec % 3600) / 60)));
  const s = Math.max(0, Math.min(59, totalSec % 60));
  return {
    state: 'upcoming' as const,
    d,
    h,
    m,
    s,
    totalHours: Math.floor(totalSec / 3600),
    totalMins: Math.floor(totalSec / 60),
  };
}

/**
 * Isolated memoized countdown block so the 1-second tick only updates digit text
 * without re-rendering the Opener WebGL canvas, title, or GSAP/CSS entrance tweens.
 */
export const OpenerCountdownBlock: React.FC<{ visible: boolean }> = React.memo(({ visible }) => {
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(SITE_CONFIG.eventStartIso, SITE_CONFIG.eventEndIso)
  );
  const [displayMode, setDisplayMode] = useState<CountdownDisplayMode>('dhms');
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | null = null;
    const tick = () =>
      setCountdown(computeCountdown(SITE_CONFIG.eventStartIso, SITE_CONFIG.eventEndIso));
    const start = () => {
      if (timer) window.clearInterval(timer);
      tick();
      timer = window.setInterval(() => {
        if (!document.hidden) tick();
      }, 1000);
    };
    const onVis = () => {
      if (document.hidden && timer) {
        window.clearInterval(timer);
        timer = null;
      } else if (!document.hidden) {
        start();
      }
    };
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const cycleCountdownMode = () => {
    setDisplayMode((m) => (m === 'dhms' ? 'hours' : m === 'hours' ? 'mins' : 'dhms'));
  };

  const tiles = [
    {
      key: 'd',
      val: String(countdown.d).padStart(2, '0'),
      label: 'DAYS',
      hoverText: `= ${countdown.d} DAYS`,
    },
    {
      key: 'h',
      val: String(countdown.h).padStart(2, '0'),
      label: 'HOURS',
      hoverText: `= ${countdown.totalHours} HRS`,
    },
    {
      key: 'm',
      val: String(countdown.m).padStart(2, '0'),
      label: 'MINS',
      hoverText: `= ${countdown.totalMins.toLocaleString()} MINS`,
    },
    {
      key: 's',
      val: String(countdown.s).padStart(2, '0'),
      label: 'SECS',
      hoverText: `= ${(countdown.totalMins * 60 + countdown.s).toLocaleString()} SECS`,
    },
  ];

  return (
    <div
      data-cursor-label=""
      className={`mt-auto max-w-[440px] space-y-2 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="inline-block bg-[#05080C]/80 px-2.5 py-1 border-l-2 border-[#FFEC00]">
        <div className="font-cyber text-[16px] sm:text-[22px] leading-tight text-white uppercase tracking-wide">
          9 GIGS. 48 HOURS. NIGHT CITY.
        </div>
        <div className="font-mono-hud text-[11px] sm:text-[12px] text-[#17E3FF]/70 tracking-[0.08em] uppercase mt-0.5">
          T-MINUS • {SITE_CONFIG.datesDisplay.toUpperCase()}
        </div>
      </div>

      {/* 1-minute ARIA live announcement */}
      <span className="sr-only" aria-live="polite">
        {countdown.state === 'live'
          ? 'CyberKavach 2026 is live now.'
          : countdown.state === 'ended'
            ? 'CyberKavach 2026 has concluded. See you next year.'
            : `${countdown.d} days, ${countdown.h} hours, ${countdown.m} minutes remaining.`}
      </span>

      {countdown.state === 'live' ? (
        <div className="inline-block px-5 py-3 bg-[rgba(9,13,20,0.92)] border border-[#0CFF0E]/60 font-cyber text-2xl sm:text-3xl text-[#0CFF0E] tracking-widest">
          LIVE NOW
        </div>
      ) : countdown.state === 'ended' ? (
        <div className="inline-block px-5 py-3 bg-[rgba(9,13,20,0.92)] border border-[#00F0FF]/60 font-cyber text-2xl sm:text-3xl text-[#00F0FF] tracking-widest">
          SEE YOU NEXT YEAR
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 sm:gap-3">
            {tiles.map((tile) => (
              <button
                key={tile.key}
                type="button"
                onClick={cycleCountdownMode}
                onMouseEnter={() => setHoveredUnit(tile.hoverText)}
                onMouseLeave={() => setHoveredUnit(null)}
                title="Click to cycle countdown view"
                className="relative shrink-0 w-[64px] h-[64px] sm:w-[88px] sm:h-[82px] flex flex-col items-center justify-center cursor-pointer transition-[box-shadow] duration-150 hover:shadow-[0_0_18px_rgba(255,236,0,0.32)]"
                style={{
                  backgroundColor: 'rgba(9,13,20,0.92)',
                  clipPath:
                    'polygon(11px 0, 100% 0, 100% calc(100% - 11px), calc(100% - 11px) 100%, 0 100%, 0 11px)',
                }}
              >
                {/* Constant 1px border following the exact 11px chamfer cut (no layout shift) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 88 82"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <polygon
                    points="11,0.5 87.5,0.5 87.5,71 77,81.5 0.5,81.5 0.5,11"
                    fill="none"
                    stroke="rgba(255,236,0,0.35)"
                    strokeWidth="1.2"
                  />
                </svg>
                <span
                  className="font-cyber text-[22px] sm:text-[32px] leading-none text-[#FFEC00] tabular-nums pointer-events-none"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {tile.val}
                </span>
                <span className="font-mono-hud text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#8A93A3] mt-1 pointer-events-none">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>

          {/* Fixed-height slot prevents any vertical layout shift on hover */}
          <div className="min-h-[24px] flex items-center">
            {(hoveredUnit || displayMode !== 'dhms') && (
              <div className="inline-block font-mono-hud text-xs px-2.5 py-0.5 bg-[#090D14]/95 border border-[#17E3FF]/45 text-[#17E3FF] pointer-events-none">
                {hoveredUnit ??
                  (displayMode === 'hours'
                    ? `= ${countdown.totalHours} TOTAL HRS`
                    : `= ${countdown.totalMins.toLocaleString()} TOTAL MINS`)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

OpenerCountdownBlock.displayName = 'OpenerCountdownBlock';
