import React, { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { useAppState } from '../context/AppStateContext';
import { CyberpunkTitle } from '../components/CyberpunkTitle';
import { CounterFlipDigit, MagneticButton } from '../utils/motionHelpers';
import { OpenerDepthCanvas } from '../components/OpenerDepthCanvas';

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

function canRunWebgl(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { hardwareConcurrency?: number; deviceMemory?: number };
  if (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) return false;
  if (nav.deviceMemory && nav.deviceMemory <= 2) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export const Opener: React.FC = () => {
  const { fxPaused, reducedMotion, scrollToSection, splashPhase } = useAppState();
  const introStarted = splashPhase === 'done';
  const [webglActive] = useState<boolean>(() => canRunWebgl());
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(SITE_CONFIG.eventStartIso, SITE_CONFIG.eventEndIso)
  );
  const [displayMode, setDisplayMode] = useState<CountdownDisplayMode>('dhms');
  const [hoveredUnit, setHoveredUnit] = useState<string | null>(null);
  const [mosaicProgress, setMosaicProgress] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [webglBgReady, setWebglBgReady] = useState(false);
  const [openerVisible, setOpenerVisible] = useState(true);
  const [dawnLocked, setDawnLocked] = useState(false);
  const [titleBuilt, setTitleBuilt] = useState(() => reducedMotion || fxPaused);
  const [hudVisible, setHudVisible] = useState(() => reducedMotion || fxPaused);

  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lensCenterRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 720,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.42 : 340,
  });
  const lensTargetRadiusRef = useRef<number>(180);
  const nightMixTargetRef = useRef<number>(0);
  const pushScaleRef = useRef<number>(reducedMotion || fxPaused ? 1.0 : 1.1);
  const fallbackDavidRef = useRef<HTMLImageElement | null>(null);

  // Pause WebGL when Opener is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setOpenerVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Item 1: Wake-up intro timing (1.3s push-in, 1.6s title build, 3.5s countdown bar slide-up)
  useEffect(() => {
    if (reducedMotion || fxPaused) {
      pushScaleRef.current = 1.0;
      setTitleBuilt(true);
      setHudVisible(true);
      return;
    }
    if (!introStarted) return;

    const titleTimer = window.setTimeout(() => setTitleBuilt(true), 1600);
    const hudTimer = window.setTimeout(() => setHudVisible(true), 3500);

    const proxy = { s: 1.1 };
    const tween = gsap.to(proxy, {
      s: 1.0,
      delay: 1.3,
      duration: 1.6,
      ease: 'expo.out',
      onUpdate: () => {
        pushScaleRef.current = proxy.s;
        if (fallbackDavidRef.current) {
          fallbackDavidRef.current.style.transform = `scale(${proxy.s.toFixed(4)})`;
        }
      },
    });
    return () => {
      window.clearTimeout(titleTimer);
      window.clearTimeout(hudTimer);
      tween.kill();
    };
  }, [reducedMotion, fxPaused, introStarted]);

  // Item 2: Keyboard 'N' toggles Night / Dawn mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'n' || e.key === 'N') {
        setDawnLocked((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    nightMixTargetRef.current = dawnLocked ? 1 : 0;
  }, [dawnLocked]);

  // Pointer parallax (max 14px shift at 1440px) + mobile tilt / auto-sway fallback
  useEffect(() => {
    if (fxPaused || reducedMotion) {
      pointerRef.current = { x: 0, y: 0 };
      return;
    }

    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current = { x: nx, y: ny };
    };

    const onTilt = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
        pointerRef.current = {
          x: Math.max(-1, Math.min(1, e.gamma / 30)),
          y: Math.max(-1, Math.min(1, (e.beta - 45) / 30)),
        };
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });

    let raf = 0;
    if (window.innerWidth < 768) {
      const t0 = performance.now();
      const sway = (now: number) => {
        const t = (now - t0) / 1000;
        pointerRef.current = { x: Math.sin(t * 0.55) * 0.45, y: Math.cos(t * 0.4) * 0.25 };
        raf = requestAnimationFrame(sway);
      };
      raf = requestAnimationFrame(sway);
    }

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [fxPaused, reducedMotion]);

  // Pixel-mosaic dissolve on scroll out of opener
  useEffect(() => {
    if (fxPaused || reducedMotion) {
      setMosaicProgress(0);
      return;
    }
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, -rect.top / (window.innerHeight * 0.65)));
      setMosaicProgress(prog);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [fxPaused, reducedMotion]);

  // IST countdown synced with visibilitychange
  useEffect(() => {
    let timer: number | null = null;
    const tick = () => setCountdown(computeCountdown(SITE_CONFIG.eventStartIso, SITE_CONFIG.eventEndIso));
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

  const useWebglLayers = webglActive && !reducedMotion;

  const updateLensFromClient = (clientX: number, clientY: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    lensCenterRef.current = {
      x: Math.max(0, Math.min(rect.width, clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, clientY - rect.top)),
    };
  };

  const expandLens = () => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    lensTargetRadiusRef.current = Math.hypot(rect.width, rect.height);
    nightMixTargetRef.current = 1;
  };

  const collapseLens = () => {
    lensTargetRadiusRef.current = 180;
    nightMixTargetRef.current = dawnLocked ? 1 : 0;
  };

  return (
    <section
      id="opener"
      ref={sectionRef}
      data-cursor-label="SCAN"
      onPointerMove={(e) => updateLensFromClient(e.clientX, e.clientY)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        updateLensFromClient(e.clientX, e.clientY);
        expandLens();
      }}
      onPointerUp={collapseLens}
      onPointerCancel={collapseLens}
      onPointerLeave={collapseLens}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updateLensFromClient(t.clientX, t.clientY);
      }}
      className="relative h-[calc(100vh-4rem)] min-h-[580px] max-h-[1040px] w-full overflow-hidden bg-[#050608] flex flex-col justify-between select-none"
    >
      {/* LAYER 0: Single-Pass Opener v3 WebGL Depth + Dawn/Night Lens + Realism Shader */}
      <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
        {!webglBgReady && (
          <img
            src="./assets/opener/keyart-opener-poster.jpg"
            alt=""
            className="w-full h-full object-cover object-[50%_18%] sm:object-[50%_25%]"
          />
        )}
        {useWebglLayers ? (
          <Suspense fallback={null}>
            <div className="absolute inset-0">
              <OpenerDepthCanvas
                pointerRef={pointerRef}
                lensCenterRef={lensCenterRef}
                lensTargetRadiusRef={lensTargetRadiusRef}
                nightMixTargetRef={nightMixTargetRef}
                pushScaleRef={pushScaleRef}
                reducedMotion={reducedMotion || fxPaused}
                isVisible={openerVisible}
                introStarted={introStarted}
                onReady={() => setWebglBgReady(true)}
              />
            </div>
          </Suspense>
        ) : reducedMotion ? (
          <img
            src={dawnLocked ? './assets/opener/keyart-original-2400.png' : './assets/opener/keyart-night-neon-2400.png'}
            alt=""
            className="w-full h-full object-cover object-[50%_18%] sm:object-[50%_25%]"
          />
        ) : (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="./assets/opener/keyart-opener-poster.jpg"
            className="w-full h-full object-cover object-[50%_18%] sm:object-[50%_25%]"
          >
            <source src="./assets/opener/keyart-opener.webm" type="video/webm" />
            <source src="./assets/opener/keyart-opener.mp4" type="video/mp4" />
          </video>
        )}
      </div>

      {/* LAYER 1 (z-30): Cyberpunk Title (DO NOT CHANGE title, glyph-as-B, or 2026 lockup) */}
      <div
        className={`relative z-30 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-5 sm:pt-10 pointer-events-auto transition-opacity duration-500 ${
          titleBuilt ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="w-full max-w-[92vw] sm:max-w-[580px] lg:max-w-[660px]">
          {titleBuilt && (
            <CyberpunkTitle
              text="CYBERKAVACH"
              subText="2 0 2 6"
              katakana="サイバーカヴァチ • 2026"
              editionBadge="PCCOE EDITION"
              variant="dawn"
              slamOnMount
              showMosaicBottom
              mosaicProgress={mosaicProgress}
              onSlamStage={(stage) => {
                if (stage === 'mid' && !fxPaused && !reducedMotion) {
                  setFlashActive(true);
                  window.setTimeout(() => setFlashActive(false), 85);
                }
              }}
            />
          )}
        </div>
      </div>

      {/* Single soft <100ms slam flash */}
      {flashActive && (
        <div aria-hidden="true" className="fixed inset-0 z-30 pointer-events-none bg-[#FCEE0A]/25" />
      )}

      {/* LAYER 3 (z-30): Slim Bottom HUD Bar (slides up at 3.5s) */}
      <div
        className={`relative z-30 w-full border-t border-white/20 bg-[#050608]/92 backdrop-blur-md transition-all duration-500 ${
          hudVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Interactive Countdown Strip (hover for unit total, click to cycle display) */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={cycleCountdownMode}
              className="text-left font-mono-hud text-sm sm:text-base font-bold text-white flex items-center gap-3 sm:gap-4 cursor-pointer min-h-[44px] px-2 hover:text-[#00F0FF] transition-colors"
              title="Click to cycle countdown units"
            >
              {countdown.state === 'live' ? (
                <span className="text-[#0CFF0E] tracking-widest">LIVE NOW</span>
              ) : countdown.state === 'ended' ? (
                <span className="text-[#00F0FF] tracking-widest">SEE YOU NEXT YEAR</span>
              ) : displayMode === 'dhms' ? (
                <>
                  <span
                    onMouseEnter={() => setHoveredUnit(`${countdown.d} Days`)}
                    onMouseLeave={() => setHoveredUnit(null)}
                    className="inline-flex items-baseline gap-1"
                  >
                    <span className="text-[#00F0FF] text-xs">D</span>
                    <CounterFlipDigit value={String(countdown.d).padStart(2, '0')} className="text-[#FCEE0A]" />
                  </span>
                  <span
                    onMouseEnter={() => setHoveredUnit(`${countdown.totalHours} Total Hours`)}
                    onMouseLeave={() => setHoveredUnit(null)}
                    className="inline-flex items-baseline gap-1"
                  >
                    <span className="text-[#00F0FF] text-xs">H</span>
                    <CounterFlipDigit value={String(countdown.h).padStart(2, '0')} />
                  </span>
                  <span
                    onMouseEnter={() => setHoveredUnit(`${countdown.totalMins.toLocaleString()} Total Mins`)}
                    onMouseLeave={() => setHoveredUnit(null)}
                    className="inline-flex items-baseline gap-1"
                  >
                    <span className="text-[#00F0FF] text-xs">M</span>
                    <CounterFlipDigit value={String(countdown.m).padStart(2, '0')} />
                  </span>
                  <span className="inline-flex items-baseline gap-1">
                    <span className="text-[#00F0FF] text-xs">S</span>
                    <CounterFlipDigit value={String(countdown.s).padStart(2, '0')} className="text-[#FF2E88]" />
                  </span>
                </>
              ) : displayMode === 'hours' ? (
                <span className="text-[#FCEE0A]">{countdown.totalHours} TOTAL HOURS</span>
              ) : (
                <span className="text-[#00F0FF]">{countdown.totalMins.toLocaleString()} TOTAL MINS</span>
              )}
            </button>

            {hoveredUnit && (
              <span className="hidden md:inline font-mono-hud text-xs px-2 py-0.5 border border-[#00F0FF]/40 bg-[#0B0F14] text-[#00F0FF]">
                {hoveredUnit}
              </span>
            )}

            <span className="hidden sm:inline font-mono-hud text-xs text-[#A6B4C4] border-l border-white/15 pl-4">
              {SITE_CONFIG.datesDisplay} &bull; PCCOE, Pune
            </span>
          </div>

          {/* Right Actions: Dawn/Night toggle + Direct Unstop Register + JACK IN scroll cue */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDawnLocked((v) => !v)}
              title="Toggle Night / Yellow Dawn (Shortcut: N)"
              className="px-3 py-2 border border-[#00F0FF]/45 bg-[#0B0F14] hover:border-[#FCEE0A] text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] cursor-pointer hidden sm:inline-flex items-center gap-1.5"
            >
              <span>{dawnLocked ? 'DAWN' : 'NIGHT'}</span>
              <span className="text-[10px] text-[#A6B4C4]">[N]</span>
            </button>
            <a
              href={SITE_CONFIG.mainRegistrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="OPEN"
              className="chamfer-btn px-4 py-2 bg-[#FF2E88] hover:bg-[#ff4697] text-[#050608] font-cyber text-xs sm:text-sm uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer shadow-[0_0_16px_rgba(255,46,136,0.45)]"
            >
              <span>REGISTER</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <MagneticButton
              type="button"
              cursorLabel="OPEN"
              onClick={() => scrollToSection('briefing')}
              className="chamfer-btn px-4 py-2 border border-[#00F0FF]/60 bg-[#0B0F14] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>JACK IN</span>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
};
