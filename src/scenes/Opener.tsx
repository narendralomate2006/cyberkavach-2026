import React, { Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { EVENT_SPAN, SITE_CONFIG } from '../data/config';
import { useAppState } from '../context/AppStateContext';
import { CyberpunkTitle } from '../components/CyberpunkTitle';
import { MagneticButton } from '../utils/motionHelpers';
import { OpenerDepthCanvas } from '../components/OpenerDepthCanvas';

interface TimeLeft {
  d: string;
  h: string;
  m: string;
  s: string;
}

function getTimeLeft(): TimeLeft {
  const diff = Math.max(0, new Date(SITE_CONFIG.eventStartIso).getTime() - Date.now());
  const totalSecs = Math.floor(diff / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return {
    d: String(days).padStart(2, '0'),
    h: String(hours).padStart(2, '0'),
    m: String(mins).padStart(2, '0'),
    s: String(secs).padStart(2, '0'),
  };
}

const InlineBottomCountdown: React.FC = () => {
  const [left, setLeft] = useState<TimeLeft>(getTimeLeft);

  useEffect(() => {
    const id = window.setInterval(() => setLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-3 font-mono-hud text-xs sm:text-sm tabular-nums whitespace-nowrap">
      <span>
        <span className="text-[#00F0FF] font-bold">D</span>{' '}
        <span className="text-[#FFEC00] font-bold">{left.d}</span>
      </span>
      <span>
        <span className="text-[#00F0FF] font-bold">H</span>{' '}
        <span className="text-[#FFEC00] font-bold">{left.h}</span>
      </span>
      <span>
        <span className="text-[#00F0FF] font-bold">M</span>{' '}
        <span className="text-[#FFEC00] font-bold">{left.m}</span>
      </span>
      <span>
        <span className="text-[#00F0FF] font-bold">S</span>{' '}
        <span className="text-[#FFEC00] font-bold">{left.s}</span>
      </span>
    </div>
  );
};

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

  // Crisp one-shot staggered entrance animations (0.45s title, 0.65s HUD)
  useEffect(() => {
    if (reducedMotion || fxPaused) {
      pushScaleRef.current = 1.0;
      setTitleBuilt(true);
      setHudVisible(true);
      return;
    }
    if (!introStarted) return;

    const titleTimer = window.setTimeout(() => setTitleBuilt(true), 450);
    const hudTimer = window.setTimeout(() => setHudVisible(true), 650);

    const proxy = { s: 1.1 };
    const tween = gsap.to(proxy, {
      s: 1.0,
      delay: 0.25,
      duration: 1.2,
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
      data-cursor="opener"
      ref={sectionRef}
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

      {/* LAYER 1 (z-30): Centered Cyberpunk Title + Supporting Tagline with Subtle Radial Scrim */}
      <div
        className={`relative z-30 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pointer-events-none transition-opacity duration-500 flex-1 flex flex-col items-center justify-center ${
          titleBuilt ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative w-full max-w-[92vw] sm:max-w-[620px] lg:max-w-[700px] flex flex-col items-center text-center py-6 px-4">
          {/* Subtle dark radial scrim behind centered lockup */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 -inset-y-8 -z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0.38) 54%, transparent 82%)',
            }}
          />

          <div className="w-full pointer-events-auto">
            {titleBuilt && (
              <CyberpunkTitle
                text="CYBERKAVACH"
                subText="2026"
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

          <div
            className={`mt-4 flex flex-col items-center gap-1 transition-opacity duration-500 ${
              hudVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <p className="cyber-subtitle text-base sm:text-xl">
              {EVENT_SPAN.headline}
            </p>
            <p className="cyber-subtitle text-xs sm:text-sm opacity-90">
              {EVENT_SPAN.label} &bull; {SITE_CONFIG.taglineSecondary}
            </p>
          </div>
        </div>
      </div>

      {/* Single soft <100ms slam flash */}
      {flashActive && (
        <div aria-hidden="true" className="fixed inset-0 z-30 pointer-events-none bg-[#FCEE0A]/25" />
      )}

      {/* LAYER 3 (z-30): Compact Single-Line Bottom Strip (Inline D/H/M/S + Dates + Actions) */}
      <div
        className={`relative z-30 w-full border-t border-white/20 bg-[#050608]/92 backdrop-blur-md transition-all duration-500 ${
          hudVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <InlineBottomCountdown />
            <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/20" />
            <span className="font-mono-hud text-xs text-[#FFEC00] uppercase tracking-wider">
              {SITE_CONFIG.datesDisplay}
            </span>
            <span className="hidden md:inline font-mono-hud text-xs text-[#A6B4C4]">
              &bull; PCCOE, Pune
            </span>
          </div>

          {/* Right Actions: Dawn/Night toggle + Direct Register + JACK IN scroll cue */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setDawnLocked((v) => !v)}
              title="Toggle Night / Yellow Dawn (Shortcut: N)"
              className="cyber-btn cyber-btn-ghost cyber-btn-compact font-mono-hud uppercase tracking-wider hidden sm:inline-flex"
            >
              <span>{dawnLocked ? 'DAWN' : 'NIGHT'}</span>
              <span className="text-[10px] text-[#A6B4C4]">[N]</span>
            </button>
            <a
              href={SITE_CONFIG.mainRegistrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="OPEN"
              className="cyber-btn cyber-btn-magenta flex-1 sm:flex-initial font-cyber uppercase tracking-wider"
            >
              <span>REGISTER</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <MagneticButton
              type="button"
              cursorLabel="OPEN"
              onClick={() => scrollToSection('briefing')}
              className="cyber-btn cyber-btn-ghost flex-1 sm:flex-initial font-mono-hud uppercase tracking-wider"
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
