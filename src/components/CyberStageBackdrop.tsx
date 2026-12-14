import React from 'react';
import { useAppState } from '../context/AppStateContext';

/**
 * Animated holographic HUD backdrop filling the right-hand stage space
 * behind characters in NightCityStage SCENE mode.
 */
export const CyberStageBackdrop: React.FC<{ accentHex: string; districtTag: string }> = ({
  accentHex,
  districtTag,
}) => {
  const { fxPaused, reducedMotion } = useAppState();
  const animate = !fxPaused && !reducedMotion;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center"
    >
      {/* Subtle 3D Perspective Grid Floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-44 opacity-30"
        style={{
          backgroundImage: `linear-gradient(${accentHex}33 1px, transparent 1px), linear-gradient(90deg, ${accentHex}33 1px, transparent 1px)`,
          backgroundSize: '36px 24px',
          transform: 'perspective(420px) rotateX(62deg)',
          transformOrigin: 'bottom center',
        }}
      />

      {/* Outer Rotating Holographic Reticle Ring */}
      <svg
        viewBox="0 0 420 420"
        className={`w-[320px] sm:w-[400px] lg:w-[460px] h-auto opacity-35 ${
          animate ? 'animate-[spin_28s_linear_infinite]' : ''
        }`}
      >
        <circle
          cx="210"
          cy="210"
          r="196"
          fill="none"
          stroke={accentHex}
          strokeWidth="1.2"
          strokeDasharray="18 10 4 10"
        />
        <circle
          cx="210"
          cy="210"
          r="164"
          fill="none"
          stroke="#FCEE0A"
          strokeWidth="1"
          strokeDasharray="48 16"
        />
        <circle cx="210" cy="210" r="6" fill={accentHex} />
      </svg>

      {/* Inner Counter-Rotating Target Ring */}
      <svg
        viewBox="0 0 300 300"
        className={`absolute w-[220px] sm:w-[270px] lg:w-[320px] h-auto opacity-40 ${
          animate ? 'animate-[spin_18s_linear_infinite_reverse]' : ''
        }`}
      >
        <circle
          cx="150"
          cy="150"
          r="136"
          fill="none"
          stroke="#FF2E88"
          strokeWidth="1.4"
          strokeDasharray="10 14"
        />
        <polygon
          points="150,24 260,88 260,212 150,276 40,212 40,88"
          fill="none"
          stroke={accentHex}
          strokeWidth="0.9"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Floating Corner Telemetry Pill + Spectrum Bars (Top-Right Empty Zone) */}
      <div className="hidden sm:flex flex-col items-end gap-2 absolute top-6 right-4 opacity-75">
        <div className="px-2.5 py-1 border border-white/15 bg-[#050608]/75 font-mono-hud text-xs text-[#00F0FF] tracking-widest">
          SYNC &bull; {districtTag.toUpperCase()}
        </div>
        <div className="flex items-end gap-1 h-8 px-2 py-1 border border-white/10 bg-[#050608]/60">
          {[42, 78, 55, 95, 62, 88, 36, 72].map((pct, i) => (
            <span
              key={i}
              className={`w-1 rounded-t-sm ${animate ? 'animate-pulse' : ''}`}
              style={{
                height: `${pct}%`,
                backgroundColor: i % 3 === 0 ? '#FCEE0A' : i % 2 === 0 ? accentHex : '#FF2E88',
                animationDelay: `${i * 140}ms`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Vertical Data Rain Streaks */}
      {animate && (
        <div className="absolute inset-0 pointer-events-none opacity-30">
          {[18, 34, 68, 84].map((leftPct, i) => (
            <span
              key={leftPct}
              className="fx-rain-streak absolute top-0 w-[1.5px] h-16"
              style={{
                left: `${leftPct}%`,
                background: `linear-gradient(180deg, transparent 0%, ${accentHex} 100%)`,
                animationDelay: `${i * 0.4}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
