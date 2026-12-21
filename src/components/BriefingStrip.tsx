import React from 'react';
import { SITE_CONFIG } from '../data/config';
import { CyberHeading } from './CyberpunkTitle';
import { useScrollVelocitySkew } from '../utils/motionHelpers';

const MARQUEE_TOKENS = [
  'CYBERKAVACH 2026',
  'OWASP STUDENT CHAPTER PCCOE',
  SITE_CONFIG.datesDisplay.toUpperCase(),
  'QUESTCON CTF',
  'ESCAPE ROOM',
  'LINUX ROOT LAB',
  'SPEAKER TOWER',
  'OWASP GOT TALENT',
];

const BRIEFING_COUNTERS = [
  { num: '09', label: 'NIGHT CITY EVENTS', accent: '#FCEE0A' },
  { num: '02', label: 'DAYS ON THE GRID', accent: '#00F0FF' },
  { num: '01', label: 'CAMPUS TAKEOVER · PCCOE', accent: '#FF2E88' },
];

export const BriefingStrip: React.FC = () => {
  const velocitySkew = useScrollVelocitySkew();

  return (
    <section
      id="briefing"
      aria-label="CyberKavach Briefing"
      className="relative w-full min-h-[42vh] bg-[#050608] border-t border-white/15 flex flex-col justify-between overflow-hidden py-8 sm:py-10"
    >
      {/* Top Scroll-Velocity Skewed Marquee */}
      <div
        className="w-full border-y border-white/15 bg-[#0B0F14] py-3 overflow-hidden"
        style={{
          transform: `skewX(${(-velocitySkew * 0.85).toFixed(2)}deg)`,
          transition: 'transform 120ms ease-out',
        }}
      >
        <div className="flex w-max animate-[marqueeScroll_26s_linear_infinite] gap-8 whitespace-nowrap font-mono-hud text-xs sm:text-sm uppercase tracking-[0.2em] text-[#00F0FF]">
          {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, idx) => (
            <span key={idx} className="inline-flex items-center gap-6">
              <span>{token}</span>
              <span className="text-[#FF2E88]">&bull;</span>
            </span>
          ))}
        </div>
      </div>

      {/* Main Concise Statement + 3 Counters */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="font-mono-hud text-xs text-[#FCEE0A] uppercase tracking-[0.2em]">
            {SITE_CONFIG.organiser}
          </div>
          <CyberHeading as="h2" sizeClass="text-3xl sm:text-5xl">
            TWO DAYS OF SECURITY &amp; EXPLOITS
          </CyberHeading>
        </div>

        <div
          className="lg:col-span-5 grid grid-cols-3 gap-3 sm:gap-4"
          style={{
            transform: `skewX(${(velocitySkew * 0.6).toFixed(2)}deg)`,
            transition: 'transform 120ms ease-out',
          }}
        >
          {BRIEFING_COUNTERS.map((c) => (
            <div
              key={c.label}
              className="panel-slab p-4 sm:p-5 flex flex-col justify-between min-h-[130px]"
            >
              <span
                className="font-cyber text-3xl sm:text-5xl leading-none"
                style={{ color: c.accent }}
              >
                {c.num}
              </span>
              <span className="font-mono-hud text-xs text-[#EEF2F6] uppercase tracking-wider mt-3">
                {c.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Spine Divider */}
      <div className="spine-divider w-full" aria-hidden="true" />
    </section>
  );
};
