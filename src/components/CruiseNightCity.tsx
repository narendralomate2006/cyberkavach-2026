import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { EVENTS } from '../data/events';
import { CHARACTER_ASSETS } from '../data/assets';
import { useAppState } from '../context/AppStateContext';
import { CyberHeading } from './CyberpunkTitle';

const CruiseNightCity3D = React.lazy(() => import('./CruiseNightCity3D'));

const SHORT_TAB_LABELS: Record<string, string> = {
  inauguration: 'INAUG',
  'school-session': 'SCHOOL',
  'college-session': 'COLLEGE',
  linux: 'LINUX',
  'speaker-session': 'SPEAKER',
  'questcon-ctf': 'CTF',
  'escape-room': 'ESCAPE',
  'owasp-got-talent': 'TALENT',
  valedictory: 'FINALE',
};

const DAY1_SLUGS = new Set([
  'inauguration',
  'school-session',
  'college-session',
  'linux',
  'speaker-session',
]);

function canRunWebgl(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface CruiseNightCityProps {
  onEnterZone: (slug: string) => void;
}

export const CruiseNightCity: React.FC<CruiseNightCityProps> = ({ onEnterZone }) => {
  const { activeEventSlug, selectStageEvent, fxPaused, reducedMotion } = useAppState();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const snapStripRef = useRef<HTMLDivElement | null>(null);

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [webglOk] = useState(() => canRunWebgl());
  const [isVisible, setIsVisible] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(() => {
    const idx = Math.max(0, EVENTS.findIndex((e) => e.slug === activeEventSlug));
    return idx / Math.max(1, EVENTS.length - 1);
  });
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = EVENTS.findIndex((e) => e.slug === activeEventSlug);
    return idx >= 0 ? idx : 0;
  });
  const [enteringSlug, setEnteringSlug] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<{ fps: number; drawCalls: number } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Track visibility so 3D pauses when off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const use3D = !isMobile && !reducedMotion && webglOk;

  const activeEvent = EVENTS[activeIndex] || EVENTS[0];
  const guideAsset =
    activeEvent.guideCharacter === 'crew'
      ? CHARACTER_ASSETS.david
      : CHARACTER_ASSETS[activeEvent.guideCharacter];
  const dayLabel = DAY1_SLUGS.has(activeEvent.slug) ? 'DAY 1' : 'DAY 2';

  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const internalScrollUpdateRef = useRef<boolean>(false);
  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;
  const smoothedProgressRef = useRef<number>(scrollProgress);
  const lastRectTopRef = useRef<number | null>(null);

  const lockProgrammaticScroll = (durationMs = 700) => {
    isProgrammaticScrollRef.current = true;
    if (programmaticTimerRef.current) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    const release = () => {
      isProgrammaticScrollRef.current = false;
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
        programmaticTimerRef.current = null;
      }
      window.removeEventListener('scrollend', release);
    };
    window.addEventListener('scrollend', release, { once: true });
    programmaticTimerRef.current = window.setTimeout(release, durationMs);
  };

  // Lock scroll-based updates during initial #/events/<slug> hash load or hashchange
  useEffect(() => {
    if (window.location.hash.startsWith('#/events/')) {
      lockProgrammaticScroll(800);
    }
    const onHashChange = () => {
      if (window.location.hash.startsWith('#/events/')) {
        lockProgrammaticScroll(800);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      if (programmaticTimerRef.current) {
        window.clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  // Single source of truth for scroll progress: Lenis when active, native scroll fallback otherwise
  useEffect(() => {
    if (!use3D) return;
    const HYSTERESIS_THRESHOLD = 0.68; // 0.5 midpoint + 0.18 dead-zone prevents 01<->02 bounce
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (isProgrammaticScrollRef.current) {
        lastRectTopRef.current = rect.top;
        return;
      }
      if (lastRectTopRef.current !== null && Math.abs(rect.top - lastRectTopRef.current) <= 4) {
        return;
      }
      lastRectTopRef.current = rect.top;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      if (rect.top <= 64 && rect.bottom >= window.innerHeight) {
        const rawP = Math.max(0, Math.min(1, (-rect.top + 64) / scrollable));
        // Smooth/damp progress before deriving activeIndex
        const dampedP = smoothedProgressRef.current + (rawP - smoothedProgressRef.current) * 0.45;
        smoothedProgressRef.current = Math.abs(rawP - dampedP) < 0.002 ? rawP : dampedP;
        setScrollProgress(rawP);

        const pos = smoothedProgressRef.current * (EVENTS.length - 1);
        const currIdx = activeIndexRef.current;
        if (Math.abs(pos - currIdx) >= HYSTERESIS_THRESHOLD) {
          const nextIdx = Math.max(0, Math.min(EVENTS.length - 1, Math.round(pos)));
          if (nextIdx !== currIdx) {
            const ev = EVENTS[nextIdx];
            activeIndexRef.current = nextIdx;
            setActiveIndex(nextIdx);
            if (ev && ev.slug !== activeEventSlug) {
              internalScrollUpdateRef.current = true;
              selectStageEvent(ev.slug, true, false);
            }
          }
        }
      }
    };

    const lenis = (
      window as unknown as {
        __ckLenis?: {
          on?: (event: string, cb: () => void) => () => void;
          off?: (event: string, cb: () => void) => void;
        };
      }
    ).__ckLenis;

    if (lenis?.on) {
      const unsub = lenis.on('scroll', handleScroll);
      return () => {
        if (typeof unsub === 'function') {
          unsub();
        } else {
          lenis.off?.('scroll', handleScroll);
        }
      };
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [use3D, activeEventSlug, selectStageEvent, fxPaused, reducedMotion]);

  const jumpToZone = (idx: number) => {
    const clamped = Math.max(0, Math.min(EVENTS.length - 1, idx));
    const ev = EVENTS[clamped];
    if (!ev) return;
    const targetP = clamped / Math.max(1, EVENTS.length - 1);
    lockProgrammaticScroll(700);
    internalScrollUpdateRef.current = true;
    activeIndexRef.current = clamped;
    smoothedProgressRef.current = targetP;
    setActiveIndex(clamped);
    setScrollProgress(targetP);
    selectStageEvent(ev.slug, true, false);

    if (use3D && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      // Only scroll the page if the City Map is not currently in view; otherwise
      // avoid fighting Lenis/scroll-snap while driving the 3D camera forward/back.
      if (rect.top > 64 || rect.bottom < window.innerHeight) {
        const lenis = (
          window as unknown as {
            __ckLenis?: { scrollTo: (t: HTMLElement | number, opts?: { offset?: number }) => void };
          }
        ).__ckLenis;
        if (lenis) {
          lenis.scrollTo(containerRef.current, { offset: -64 });
        } else {
          containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } else if (snapStripRef.current) {
      const card = snapStripRef.current.children[clamped] as HTMLElement | undefined;
      card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  // Keep 3D camera waypoint synced when activeEventSlug changes externally
  useEffect(() => {
    if (internalScrollUpdateRef.current) {
      internalScrollUpdateRef.current = false;
      return;
    }
    const idx = EVENTS.findIndex((e) => e.slug === activeEventSlug);
    if (idx >= 0) {
      const targetP = idx / Math.max(1, EVENTS.length - 1);
      lockProgrammaticScroll(700);
      activeIndexRef.current = idx;
      smoothedProgressRef.current = targetP;
      setActiveIndex(idx);
      setScrollProgress(targetP);
    }
  }, [activeEventSlug]);

  // Global keyboard navigation (ArrowRight/Left, W/S) while City Map is visible
  useEffect(() => {
    if (!isVisible) return;
    const onWinKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        jumpToZone(activeIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        jumpToZone(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onWinKeyDown);
    return () => window.removeEventListener('keydown', onWinKeyDown);
  });

  const triggerEnter = (slug: string) => {
    if (enteringSlug) return;
    setEnteringSlug(slug);
    window.setTimeout(() => {
      setEnteringSlug(null);
      onEnterZone(slug);
    }, reducedMotion || fxPaused ? 120 : 900);
  };

  // Keyboard navigation (Enter on focused container; Arrow/W/S handled by window listener above)
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      triggerEnter(activeEvent.slug);
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-draw-calls={metrics?.drawCalls ?? 0}
      data-fps={metrics?.fps ?? 0}
      className={`relative w-full focus:outline-none ${
        use3D ? 'h-[280vh]' : 'min-h-[calc(100vh-4rem)]'
      }`}
    >
      <div
        className={`${
          use3D ? 'sticky top-16 h-[calc(100vh-4rem)]' : 'relative min-h-[calc(100vh-4rem)]'
        } w-full overflow-hidden bg-[#04070C] flex flex-col justify-between`}
      >
        {/* 3D WebGL Avenue OR 2D Horizontal Scroll-Snap Fallback */}
        {use3D ? (
          <div className="absolute inset-0 z-0">
            <Suspense
              fallback={
                <div className="w-full h-full bg-[#04070C] flex items-center justify-center font-mono-hud text-xs text-[#00F0FF]">
                  LOADING SECTOR-07 AVENUE...
                </div>
              }
            >
              <CruiseNightCity3D
                targetZoneIndex={activeIndex}
                scrollProgress={scrollProgress}
                enteringSlug={enteringSlug}
                fxPaused={fxPaused}
                isVisible={isVisible}
                onSelectLandmark={(slug) => triggerEnter(slug)}
                onMetrics={setMetrics}
              />
            </Suspense>
          </div>
        ) : (
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img
              src="./assets/bg/night-layer-sky.webp"
              alt=""
              className="w-full h-full object-cover opacity-55"
            />
            <img
              src="./assets/bg/hero-layer-street.webp"
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-45 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#04070C]/80 via-[#04070C]/45 to-[#04070C]/95" />
          </div>
        )}

        {/* Top Header + HUD Bar */}
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-4 sm:pt-6 flex flex-wrap items-start justify-between gap-4 pointer-events-none">
          <div className="space-y-1.5">
            <div className="font-mono-hud text-xs uppercase tracking-[0.22em] text-[#00F0FF]">
              SCROLLABLE 3D AVENUE • SECTOR-07
            </div>
            <CyberHeading as="h2" sizeClass="text-3xl sm:text-5xl">
              CRUISE NIGHT CITY
            </CyberHeading>
            <div className="pt-1 flex items-center gap-2">
              <span className="font-mono-hud text-xs px-2.5 py-1 bg-[#050608]/90 border border-[#00F0FF]/50 text-[#00F0FF] uppercase tracking-wider">
                ZONE 0{activeEvent.order}/09 • {activeEvent.districtName}
              </span>
            </div>
          </div>

          <div className="bg-[#050608]/90 border border-white/15 px-3.5 py-2 space-y-1.5 min-w-[180px]">
            <div className="flex items-center justify-between font-mono-hud text-xs text-[#FCEE0A]">
              <span>AVENUE DEPTH</span>
              <span>0{activeEvent.order}/09</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#00F0FF] transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / EVENTS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2D Scroll-Snap Strip on Mobile / Reduced Motion / No WebGL */}
        {!use3D && (
          <div
            ref={snapStripRef}
            className="relative z-20 flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 py-4 no-scrollbar my-auto"
          >
            {EVENTS.map((ev, idx) => {
              const gAsset =
                ev.guideCharacter === 'crew'
                  ? CHARACTER_ASSETS.david
                  : CHARACTER_ASSETS[ev.guideCharacter];
              return (
                <div
                  key={ev.slug}
                  className="snap-center shrink-0 w-[84vw] max-w-[340px] panel-hud p-4 space-y-3 border-l-4"
                  style={{ borderLeftColor: ev.accentHex }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-hud text-xs text-[#00F0FF]">
                      GIG 0{ev.order} • {DAY1_SLUGS.has(ev.slug) ? 'DAY 1' : 'DAY 2'}
                    </span>
                    <img
                      src={gAsset.mobileWebp}
                      alt={gAsset.displayName}
                      width={36}
                      height={36}
                      className="w-9 h-9 rounded-full object-cover object-top border border-white/25"
                    />
                  </div>
                  <CyberHeading as="h3" sizeClass="text-2xl">
                    {ev.title}
                  </CyberHeading>
                  <p className="text-sm text-[#EEF2F6]">{ev.pitch}</p>
                  <button
                    type="button"
                    onClick={() => {
                      jumpToZone(idx);
                      triggerEnter(ev.slug);
                    }}
                    className="chamfer-btn w-full py-2.5 bg-[#FFEC00] text-[#050608] font-cyber text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ENTER LOCATION</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom HUD: Compact Bottom-Left Event Card + 01-09 Strip */}
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-3 space-y-2.5">
          {use3D && (
            <div className="flex justify-start">
              <div
                key={activeEvent.slug}
                className="panel-hud p-3.5 sm:p-4 w-full max-w-sm border-l-4 shadow-2xl space-y-2.5 transition-all duration-300"
                style={{ borderLeftColor: activeEvent.accentHex }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={guideAsset.mobileWebp}
                      alt={guideAsset.displayName}
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover object-top border border-white/25 bg-[#050608]"
                    />
                    <div>
                      <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-wider">
                        GIG 0{activeEvent.order} • {dayLabel}
                      </div>
                      <div className="font-mono-hud text-xs text-[#EEF2F6]">
                        {guideAsset.displayName}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => jumpToZone(activeIndex - 1)}
                      aria-label="Previous zone"
                      className="p-2 border border-white/20 bg-[#0B0F14] hover:border-[#00F0FF] text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToZone(activeIndex + 1)}
                      aria-label="Next zone"
                      className="p-2 border border-white/20 bg-[#0B0F14] hover:border-[#00F0FF] text-white cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <CyberHeading as="h3" sizeClass="text-2xl sm:text-3xl">
                  {activeEvent.title}
                </CyberHeading>
                <p className="text-sm text-[#EEF2F6] leading-snug">{activeEvent.pitch}</p>

                <button
                  type="button"
                  onClick={() => triggerEnter(activeEvent.slug)}
                  className="chamfer-btn w-full py-2.5 px-4 bg-[#FFEC00] hover:bg-[#fff34d] text-[#050608] font-cyber text-xs sm:text-sm uppercase tracking-wider min-h-[44px] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>ENTER LOCATION</span>
                </button>
              </div>
            </div>
          )}

          {/* Bottom 9-Tab Avenue Strip */}
          <div className="bg-[#050608]/92 border border-white/15 px-2.5 py-2 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
            {EVENTS.map((ev, idx) => {
              const isAct = idx === activeIndex;
              return (
                <button
                  key={ev.slug}
                  type="button"
                  title={ev.title}
                  aria-label={`0${ev.order} ${ev.title}`}
                  onClick={() => jumpToZone(idx)}
                  className={`px-2.5 py-1.5 font-mono-hud text-xs uppercase tracking-wider border shrink-0 min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isAct
                      ? 'bg-[#FFEC00] text-[#050608] border-[#FFEC00] font-bold'
                      : 'bg-[#0B0F14] text-[#A6B4C4] border-white/15 hover:text-white hover:border-[#00F0FF]/60'
                  }`}
                >
                  <span>0{ev.order}</span>
                  <span>{SHORT_TAB_LABELS[ev.slug] || ev.title.slice(0, 6)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
