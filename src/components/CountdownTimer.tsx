import React, { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../data/config';
import { DetailsSoonBadge } from './DetailsSoonBadge';

interface CountdownParts {
  state: 'upcoming' | 'live' | 'ended';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeIstCountdown(): CountdownParts {
  const startMs = Date.parse(SITE_CONFIG.eventStartIso);
  const endMs = Date.parse(SITE_CONFIG.eventEndIso);
  const nowMs = Date.now();

  if (nowMs >= endMs) {
    return { state: 'ended', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (nowMs >= startMs) {
    return { state: 'live', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = Math.max(0, startMs - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.max(0, Math.min(23, Math.floor((totalSec % 86400) / 3600)));
  const minutes = Math.max(0, Math.min(59, Math.floor((totalSec % 3600) / 60)));
  const seconds = Math.max(0, Math.min(59, totalSec % 60));

  return { state: 'upcoming', days, hours, minutes, seconds };
}

export const CountdownTimer: React.FC = () => {
  const [parts, setParts] = useState<CountdownParts>(() => computeIstCountdown());
  const [srAnnouncement, setSrAnnouncement] = useState<string>('');
  const lastMinuteRef = useRef<number>(-1);

  useEffect(() => {
    let timerId: number | null = null;

    const sync = () => {
      const next = computeIstCountdown();
      setParts(next);
      if (next.minutes !== lastMinuteRef.current) {
        lastMinuteRef.current = next.minutes;
        if (next.state === 'upcoming') {
          setSrAnnouncement(
            `${next.days} days, ${next.hours} hours, and ${next.minutes} minutes until CyberKavach 2026.`
          );
        } else if (next.state === 'live') {
          setSrAnnouncement('CyberKavach 2026 is live now.');
        } else {
          setSrAnnouncement('CyberKavach 2026 has concluded. See you next year.');
        }
      }
    };

    const startTicker = () => {
      if (timerId !== null) window.clearInterval(timerId);
      sync();
      timerId = window.setInterval(() => {
        if (!document.hidden) {
          sync();
        }
      }, 1000);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      } else {
        startTicker();
      }
    };

    startTicker();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      if (timerId !== null) window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const tiles = [
    { label: 'DAYS', value: String(parts.days).padStart(2, '0') },
    { label: 'HOURS', value: String(parts.hours).padStart(2, '0') },
    { label: 'MINS', value: String(parts.minutes).padStart(2, '0') },
    { label: 'SECS', value: String(parts.seconds).padStart(2, '0') },
  ];

  return (
    <div className="space-y-2.5">
      {/* Screen-reader live region updated at most once per minute (Section 12) */}
      <span className="sr-only" aria-live="polite">
        {srAnnouncement}
      </span>

      {parts.state === 'live' && (
        <div className="chamfer-panel inline-flex items-center gap-2.5 px-5 py-3 border border-[#0CFF0E] bg-[#0CFF0E]/15 text-[#0CFF0E] font-display text-xl font-black uppercase tracking-widest">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0CFF0E]" aria-hidden="true" />
          LIVE NOW
        </div>
      )}

      {parts.state === 'ended' && (
        <div className="chamfer-panel inline-flex items-center gap-2.5 px-5 py-3 border border-[#00F0FF] bg-[#00F0FF]/10 text-[#00F0FF] font-display text-xl font-black uppercase tracking-widest">
          SEE YOU NEXT YEAR
        </div>
      )}

      {parts.state === 'upcoming' && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md">
          {tiles.map((t) => (
            <div
              key={t.label}
              className="chamfer-panel border border-[#00F0FF]/45 bg-[#050608]/90 px-2.5 py-3 text-center backdrop-blur-sm shadow-[0_0_16px_rgba(0,240,255,0.12)]"
            >
              <div
                key={t.value}
                className="font-display text-2xl sm:text-3xl font-black text-white tabular-nums tracking-wider"
              >
                {t.value}
              </div>
              <div className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.2em] text-[#00F0FF] mt-0.5">
                {t.label}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-hud text-[#EEF2F6]">
        <span className="px-2.5 py-1 bg-[#050608]/90 border border-white/15">
          {SITE_CONFIG.datesDisplay} // IST
        </span>
        <DetailsSoonBadge value={SITE_CONFIG.day1StartTimeIst} label="Time" />
      </div>
    </div>
  );
};
