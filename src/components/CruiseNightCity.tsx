import React, { useEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { EVENTS } from '../data/events';
import { useAppState } from '../context/AppStateContext';
import { sfx } from '../utils/sfx.js';

interface BeaconCoord {
  left: string;
  top: string;
  stemDown?: boolean;
}

const BEACON_COORDS: Record<string, BeaconCoord> = {
  inauguration: { left: '6%', top: '58%' },
  'school-session': { left: '15%', top: '45%' },
  'college-session': { left: '29%', top: '38%' },
  linux: { left: '39%', top: '56%' },
  'speaker-session': { left: '49%', top: '33%' },
  'questcon-ctf': { left: '59%', top: '48%' },
  'escape-room': { left: '65%', top: '39%' },
  'owasp-got-talent': { left: '77%', top: '41%' },
  valedictory: { left: '90%', top: '57%' },
};

interface CruiseNightCityProps {
  onEnterZone: (slug: string) => void;
}

export const CruiseNightCity: React.FC<CruiseNightCityProps> = ({ onEnterZone }) => {
  const { activeEventSlug, selectStageEvent, fxPaused, reducedMotion } = useAppState();

  const initialIdx = (() => {
    const found = EVENTS.findIndex((e) => e.slug === activeEventSlug);
    return found >= 0 ? found : 5; // Default to 06 QUESTCON CTF
  })();

  const [activeIndex, setActiveIndex] = useState<number>(initialIdx);
  const [enteringSlug, setEnteringSlug] = useState<string | null>(null);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const targetPtr = useRef({ x: 0, y: 0 });
  const currentPtr = useRef({ x: 0, y: 0 });

  const activeEvent = EVENTS[activeIndex] || EVENTS[5] || EVENTS[0];

  const motionDisabled =
    fxPaused ||
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Sync activeIndex when activeEventSlug changes externally
  useEffect(() => {
    const idx = EVENTS.findIndex((e) => e.slug === activeEventSlug);
    if (idx >= 0 && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  }, [activeEventSlug]);

  // Pause/play video when fxPaused or reducedMotion changes
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (motionDisabled) {
      v.pause();
    } else {
      v.play().catch(() => {});
    }
  }, [motionDisabled]);

  // Smooth damped pointer parallax (±12px translate on 1.03-scaled video wrapper)
  useEffect(() => {
    if (motionDisabled) {
      targetPtr.current = { x: 0, y: 0 };
      currentPtr.current = { x: 0, y: 0 };
      setParallax({ x: 0, y: 0 });
      return;
    }

    let rafId = 0;
    const tick = () => {
      const c = currentPtr.current;
      const t = targetPtr.current;
      const dx = t.x - c.x;
      const dy = t.y - c.y;
      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        c.x += dx * 0.12;
        c.y += dy * 0.12;
        setParallax({ x: c.x * -12, y: c.y * -12 });
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [motionDisabled]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (motionDisabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    targetPtr.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  const handlePointerLeave = () => {
    targetPtr.current = { x: 0, y: 0 };
  };

  const selectBeacon = (idx: number) => {
    const clamped = Math.max(0, Math.min(EVENTS.length - 1, idx));
    const ev = EVENTS[clamped];
    if (!ev) return;
    sfx.playUiSwitch();
    setActiveIndex(clamped);
    selectStageEvent(ev.slug, true, false);
  };

  const triggerEnter = (slug: string) => {
    if (enteringSlug) return;
    setEnteringSlug(slug);
    window.setTimeout(() => {
      setEnteringSlug(null);
      onEnterZone(slug);
    }, motionDisabled ? 80 : 320);
  };

  const openBeaconStage = (idx: number, slug: string) => {
    selectBeacon(idx);
    triggerEnter(slug);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      selectBeacon(activeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 's' || e.key === 'S') {
      e.preventDefault();
      selectBeacon(activeIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerEnter(activeEvent.slug);
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full aspect-[16/9] min-h-[380px] md:aspect-auto md:h-[calc(100vh-4rem)] md:min-h-[560px] md:max-h-[920px] overflow-hidden bg-[#04070C] flex flex-col justify-between focus:outline-none select-none"
    >
      {/* Minimal Top HUD Chrome (pinned to viewport width on one horizontal line) */}
      <div className="relative z-30 max-w-[1440px] w-full mx-auto px-2.5 sm:px-8 pt-2.5 sm:pt-5 flex items-center justify-between gap-1.5 sm:gap-3 pointer-events-none">
        <div className="px-2 sm:px-3.5 py-1 sm:py-1.5 bg-[#050608]/85 border border-[#00F0FF]/45 backdrop-blur-sm font-mono-hud text-[9px] sm:text-xs uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[#00F0FF] whitespace-nowrap shrink-0">
          3D NIGHT CITY &bull; 09 SECTORS
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
          <div className="px-2 sm:px-3 py-1 sm:py-2 bg-[#050608]/85 border border-white/20 backdrop-blur-sm font-mono-hud text-[10px] sm:text-xs text-[#FCEE0A] tabular-nums whitespace-nowrap shrink-0">
            CAM 0{activeEvent.order}
          </div>
          <button
            type="button"
            onClick={() => triggerEnter(activeEvent.slug)}
            className="cyber-btn cyber-btn-primary cyber-btn-compact font-cyber uppercase tracking-wider !min-h-[32px] sm:!min-h-[38px] !px-2 sm:!px-3.5 !py-1 sm:!py-2 !text-[10px] sm:!text-xs"
          >
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>ENTER STAGE</span>
          </button>
        </div>
      </div>

      {/* Horizontally pannable 16:9 Widescreen Street & Floating 01-09 Beacons */}
      <div className="absolute inset-0 z-10 w-full h-full overflow-x-auto md:overflow-hidden touch-pan-x no-scrollbar">
        <div className="relative min-w-[760px] w-full h-full md:min-w-full overflow-hidden">
          {/* Full-bleed looping street video with ±12px damped parallax & 1.03 scale */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.03)`,
              transformOrigin: 'center center',
            }}
          >
            <video
              ref={videoRef}
              src="./assets/night-city-loop.mp4"
              autoPlay={!motionDisabled}
              loop
              muted
              playsInline
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                transform: 'scale(1.22)',
                transformOrigin: '10% 10%',
              }}
            />
          </div>

          {/* Subtle dark gradient vignette overlay so HUD & beacons pop crisply */}
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(4,7,12,0.12) 25%, rgba(4,7,12,0.58) 78%, rgba(4,7,12,0.86) 100%)',
            }}
          />

          {/* 9 Floating Clickable District Beacons (Desktop, Tablet & Mobile) */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            {EVENTS.map((ev, idx) => {
              const coord = BEACON_COORDS[ev.slug] || { left: `${10 + idx * 10}%`, top: '48%' };
              const isActive = idx === activeIndex;
              const isLive = ev.slug === 'questcon-ctf';

              return (
                <div
                  key={ev.slug}
                  style={{ left: coord.left, top: coord.top }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-auto"
                >
                  <button
                    type="button"
                    aria-label={`0${ev.order} ${ev.title}`}
                    onMouseEnter={() => sfx.playBeaconHover()}
                    onClick={() => openBeaconStage(idx, ev.slug)}
                    className={`group px-2 sm:px-2.5 py-1 sm:py-1.5 backdrop-blur-md border font-mono-hud text-[clamp(9px,1.1vw,11px)] uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all duration-150 flex items-center gap-1 sm:gap-1.5 shadow-lg ${
                      isActive
                        ? 'bg-[#050608]/95 border-[#FFEC00] text-[#FFEC00] scale-105 shadow-[0_0_16px_rgba(255,236,0,0.45)]'
                        : 'bg-[#050608]/80 border-[#00F0FF]/45 text-[#EEF2F6] hover:border-[#FFEC00] hover:text-[#FFEC00]'
                    }`}
                  >
                    <span className={isActive ? 'text-[#00F0FF] font-bold' : 'text-[#00F0FF]'}>
                      0{ev.order}
                    </span>
                    <span className="font-semibold">{ev.title}</span>
                    {isLive && (
                      <span className="px-1 py-0.5 bg-[#FF2E88] text-[#050608] text-[8px] sm:text-[9px] font-bold leading-none">
                        LIVE
                      </span>
                    )}
                  </button>

                  {/* Thin glowing leader line + dot anchor */}
                  <div
                    aria-hidden="true"
                    className="flex flex-col items-center pointer-events-none"
                  >
                    <span
                      className="w-px h-5 sm:h-7 transition-colors"
                      style={{
                        background: isActive
                          ? 'linear-gradient(180deg, #FFEC00 0%, rgba(255,236,0,0.2) 100%)'
                          : 'linear-gradient(180deg, rgba(0,240,255,0.75) 0%, rgba(0,240,255,0.15) 100%)',
                      }}
                    />
                    <span
                      className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border transition-all ${
                        isActive
                          ? 'bg-[#FFEC00] border-[#050608] shadow-[0_0_10px_#FFEC00]'
                          : 'bg-[#00F0FF] border-[#050608] shadow-[0_0_8px_#00F0FF]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Minimal Bottom HUD Chrome (pinned to viewport width) */}
      <div className="relative z-30 max-w-[1440px] w-full mx-auto px-3 sm:px-8 pb-3 sm:pb-4 flex items-center justify-between font-mono-hud text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] pointer-events-none">
        <span className="hidden sm:inline text-transparent select-none">PCCOE • 3D GRID</span>
        <span className="text-[#00F0FF] bg-[#050608]/80 px-2.5 sm:px-3 py-1 border border-white/10 mx-auto whitespace-nowrap">
          SELECT A DISTRICT BEACON
        </span>
        <span className="text-[#A6B4C4] hidden sm:inline whitespace-nowrap">PCCOE &bull; 3D GRID</span>
      </div>
    </div>
  );
};
