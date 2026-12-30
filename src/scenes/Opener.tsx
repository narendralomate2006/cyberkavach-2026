import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { useAppState } from '../context/AppStateContext';
import { CyberpunkTitle } from '../components/CyberpunkTitle';
import { MagneticButton } from '../utils/motionHelpers';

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

/**
 * Generates an SVG 4-point concave sparkle/star path centered at (cx, cy).
 * When expanding (press-hold), pinch factor smoothly rounds out toward a circle.
 */
function buildSparklePath(cx: number, cy: number, r: number, expandRatio: number): string {
  const pinch = r * (0.18 + expandRatio * 0.6);
  return [
    `M ${cx.toFixed(1)} ${(cy - r).toFixed(1)}`,
    `Q ${(cx + pinch).toFixed(1)} ${(cy - pinch).toFixed(1)} ${(cx + r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx + pinch).toFixed(1)} ${(cy + pinch).toFixed(1)} ${cx.toFixed(1)} ${(cy + r).toFixed(1)}`,
    `Q ${(cx - pinch).toFixed(1)} ${(cy + pinch).toFixed(1)} ${(cx - r).toFixed(1)} ${cy.toFixed(1)}`,
    `Q ${(cx - pinch).toFixed(1)} ${(cy - pinch).toFixed(1)} ${cx.toFixed(1)} ${(cy - r).toFixed(1)}`,
    'Z',
  ].join(' ');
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

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

export const Opener: React.FC = () => {
  const { fxPaused, reducedMotion, scrollToSection, splashPhase } = useAppState();
  const introStarted = splashPhase === 'done';
  const [mosaicProgress, setMosaicProgress] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [dawnLocked, setDawnLocked] = useState(false);
  const [titleBuilt, setTitleBuilt] = useState(() => reducedMotion || fxPaused);
  const [hudVisible, setHudVisible] = useState(() => reducedMotion || fxPaused);

  const sectionRef = useRef<HTMLElement | null>(null);
  const artWrapRef = useRef<HTMLDivElement | null>(null);
  const revealClipPathRef = useRef<SVGPathElement | null>(null);
  const glowPathOuterRef = useRef<SVGPathElement | null>(null);
  const glowPathInnerRef = useRef<SVGPathElement | null>(null);
  const glowGroupRef = useRef<SVGGElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const targetPosRef = useRef<{ x: number; y: number }>({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 720,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.42 : 340,
  });
  const smoothPosRef = useRef<{ x: number; y: number }>({ ...targetPosRef.current });
  const targetRadRef = useRef<number>(175);
  const smoothRadRef = useRef<number>(175);
  const pointerActiveRef = useRef<boolean>(false);
  const pointerHeldRef = useRef<boolean>(false);
  const dawnLockedRef = useRef<boolean>(false);

  useEffect(() => {
    dawnLockedRef.current = dawnLocked;
  }, [dawnLocked]);

  // Crisp one-shot staggered entrance animations (0.45s title, 0.65s HUD)
  // Scale capped strictly at 1.02 -> 1.00 and cleared completely when settled.
  useEffect(() => {
    if (reducedMotion || fxPaused) {
      setTitleBuilt(true);
      setHudVisible(true);
      if (artWrapRef.current) artWrapRef.current.style.transform = '';
      return;
    }
    if (!introStarted) return;

    const titleTimer = window.setTimeout(() => setTitleBuilt(true), 450);
    const hudTimer = window.setTimeout(() => setHudVisible(true), 650);

    const proxy = { s: 1.02 };
    const tween = gsap.to(proxy, {
      s: 1.0,
      delay: 0.25,
      duration: 1.0,
      ease: 'expo.out',
      onUpdate: () => {
        if (artWrapRef.current) {
          artWrapRef.current.style.transform =
            proxy.s > 1.0005 ? `scale(${proxy.s.toFixed(4)})` : '';
        }
      },
      onComplete: () => {
        if (artWrapRef.current) artWrapRef.current.style.transform = '';
      },
    });
    return () => {
      window.clearTimeout(titleTimer);
      window.clearTimeout(hudTimer);
      tween.kill();
    };
  }, [reducedMotion, fxPaused, introStarted]);

  // Keyboard 'N' toggles Night / Dawn mode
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

  // Smooth damped 4-point sparkle reveal mask + ambient glowing Neon Static Dust canvas
  // Note: Glow/bloom applies ONLY to the SVG sparkle outline and particles — NEVER to the keyart <img> layers.
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = fxCanvasRef.current;
    if (!section) return;

    let rafId = 0;
    let lastTime = performance.now();
    const ctx = canvas?.getContext('2d') ?? null;
    const palette = ['#FCEE0A', '#0CFF0E', '#00F0FF', '#FF2E88'];

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const particles: DustParticle[] = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 14,
      vy: -(10 + Math.random() * 18),
      r: 1.2 + Math.random() * 2.1,
      alpha: 0.25 + Math.random() * 0.45,
      color: palette[i % palette.length],
    }));

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      if (!pointerActiveRef.current) {
        targetPosRef.current = { x: width * 0.5, y: height * 0.44 };
        smoothPosRef.current = { x: width * 0.5, y: height * 0.44 };
      }
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const follow = 1 - Math.exp(-dt * 14);
      const radFollow = 1 - Math.exp(-dt * 9);

      if (reducedMotion || fxPaused) {
        smoothPosRef.current.x = targetPosRef.current.x;
        smoothPosRef.current.y = targetPosRef.current.y;
        smoothRadRef.current = 0;
      } else {
        smoothPosRef.current.x += (targetPosRef.current.x - smoothPosRef.current.x) * follow;
        smoothPosRef.current.y += (targetPosRef.current.y - smoothPosRef.current.y) * follow;
        const desiredRad = pointerHeldRef.current ? Math.hypot(width, height) : targetRadRef.current;
        smoothRadRef.current += (desiredRad - smoothRadRef.current) * radFollow;
      }

      const cx = smoothPosRef.current.x;
      const cy = smoothPosRef.current.y;
      const r = smoothRadRef.current;
      const expandRatio = Math.max(0, Math.min(1, (r - 210) / 480));

      const showSparkle = !dawnLockedRef.current && !reducedMotion && !fxPaused && r > 1;
      const d = showSparkle ? buildSparklePath(cx, cy, r, expandRatio) : 'M 0 0 Z';

      if (revealClipPathRef.current) {
        revealClipPathRef.current.setAttribute('d', d);
      }
      if (glowPathOuterRef.current) {
        glowPathOuterRef.current.setAttribute('d', d);
      }
      if (glowPathInnerRef.current) {
        glowPathInnerRef.current.setAttribute('d', d);
      }
      if (glowGroupRef.current) {
        glowGroupRef.current.style.opacity =
          showSparkle && !pointerHeldRef.current ? '1' : showSparkle ? '0.35' : '0';
      }

      // Render glowing ambient dust & embers + cursor sparkle trail on <canvas>
      if (ctx && canvas) {
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        if (!reducedMotion && !fxPaused) {
          for (const p of particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.y < -12) {
              p.y = height + 12;
              p.x = Math.random() * width;
            }
            if (p.x < -12) p.x = width + 12;
            if (p.x > width + 12) p.x = -12;

            const distToCursor = Math.hypot(p.x - cx, p.y - cy);
            const boost = pointerActiveRef.current ? Math.exp(-distToCursor / 160) * 0.45 : 0;

            ctx.save();
            ctx.globalAlpha = Math.min(1, p.alpha + boost);
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Subtle Neon Static Dust ring glow around cursor center (pointer-events: none)
          if (pointerActiveRef.current && !dawnLockedRef.current && !pointerHeldRef.current) {
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 42);
            grad.addColorStop(0, 'rgba(252, 238, 10, 0.22)');
            grad.addColorStop(0.45, 'rgba(12, 255, 14, 0.08)');
            grad.addColorStop(1, 'rgba(0, 240, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, 42, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [fxPaused, reducedMotion]);

  const updatePointer = (clientX: number, clientY: number) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    pointerActiveRef.current = true;
    targetPosRef.current = {
      x: Math.max(0, Math.min(rect.width, clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, clientY - rect.top)),
    };
  };

  return (
    <section
      id="opener"
      data-cursor="opener"
      ref={sectionRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        updatePointer(e.clientX, e.clientY);
        pointerHeldRef.current = true;
      }}
      onPointerUp={() => {
        pointerHeldRef.current = false;
      }}
      onPointerCancel={() => {
        pointerHeldRef.current = false;
      }}
      onPointerLeave={() => {
        pointerHeldRef.current = false;
        pointerActiveRef.current = false;
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updatePointer(t.clientX, t.clientY);
      }}
      className="relative h-[calc(100vh-4rem)] min-h-[580px] max-h-[1040px] w-full overflow-hidden bg-[#050608] flex flex-col justify-between select-none"
    >
      {/* Hidden SVG defining the dynamic 4-point star/sparkle reveal clipPath & Gaussian bloom filter */}
      <svg
        aria-hidden="true"
        className="absolute w-0 h-0 pointer-events-none"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      >
        <defs>
          <clipPath id="opener-sparkle-clip" clipPathUnits="userSpaceOnUse">
            <path ref={revealClipPathRef} d="M 0 0 Z" />
          </clipPath>
          <filter
            id="opener-sparkle-bloom"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blurOuter" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blurInner" />
            <feMerge>
              <feMergeNode in="blurOuter" />
              <feMergeNode in="blurInner" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      {/* LAYER 0: Razor-sharp dual native <img> keyart layers (ZERO blur on either image) */}
      <div
        ref={artWrapRef}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        {/* Base Layer: Sharp Purple/Magenta Night-Neon Keyart */}
        <img
          src="./assets/keyart-night-neon-sharp.webp"
          alt=""
          width={2000}
          height={1125}
          decoding="sync"
          loading="eager"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />

        {/* Reveal Layer: Sharp Yellow-Sky Keyart (clipped by 4-point sparkle cursor mask or full when DAWN is active) */}
        <img
          src="./assets/keyart-original-sharp.webp"
          alt=""
          width={2000}
          height={1125}
          decoding="sync"
          loading="eager"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-top"
          style={{
            clipPath: dawnLocked ? 'none' : 'url(#opener-sparkle-clip)',
            opacity: dawnLocked ? 1 : !reducedMotion && !fxPaused ? 1 : 0,
          }}
        />

        {/* Glowing Spine LED pulse overlay (Gaussian bloom ONLY on this LED mask, never on base keyart) */}
        {!reducedMotion && !fxPaused && (
          <img
            src="./assets/opener/keyart-spine-leds-mask.png"
            alt=""
            width={2400}
            height={1350}
            decoding="async"
            loading="eager"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none fx-spine-pulse"
            style={{
              mixBlendMode: 'screen',
              filter: 'drop-shadow(0 0 8px rgba(12,255,14,0.85)) sepia(1) hue-rotate(68deg) saturate(4)',
              opacity: 0.42,
            }}
          />
        )}
      </div>

      {/* LAYER 0.5: Glowing yellow-green neon outline around the 4-point sparkle cursor mask (pointer-events: none) */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-10 pointer-events-none"
      >
        <g ref={glowGroupRef} style={{ opacity: 0, transition: 'opacity 180ms ease' }}>
          <path
            ref={glowPathOuterRef}
            d="M 0 0 Z"
            fill="none"
            stroke="#0CFF0E"
            strokeWidth="3.5"
            filter="url(#opener-sparkle-bloom)"
            strokeOpacity="0.88"
          />
          <path
            ref={glowPathInnerRef}
            d="M 0 0 Z"
            fill="none"
            stroke="#FCEE0A"
            strokeWidth="1.6"
          />
        </g>
      </svg>

      {/* LAYER 0.6: Ambient Neon Static Dust & glowing ember particles canvas (pointer-events: none) */}
      <canvas
        ref={fxCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-20 pointer-events-none"
      />

      {/* LAYER 1 (z-30): Centered Cyberpunk Title + Supporting Tagline */}
      <div
        className={`relative z-30 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pointer-events-none transition-opacity duration-500 flex-1 flex flex-col items-center justify-center ${
          titleBuilt ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="relative w-full max-w-[96vw] sm:max-w-[780px] lg:max-w-[960px] xl:max-w-[1060px] flex flex-col items-center text-center py-6 px-2 sm:px-4">
          {/* Small localized radial scrim strictly behind the centered text block (pointer-events: none) */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-4 -inset-y-2 -z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 62% 46% at center, rgba(5,6,8,0.28) 0%, rgba(5,6,8,0.12) 52%, transparent 78%)',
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
        </div>
      </div>

      {/* Single soft <100ms slam flash */}
      {flashActive && (
        <div aria-hidden="true" className="fixed inset-0 z-30 pointer-events-none bg-[#FCEE0A]/25" />
      )}

      {/* LAYER 3 (z-30): Compact Bottom Strip (Two clean rows on mobile, single row on desktop) */}
      <div
        className={`relative z-30 w-full border-t border-white/20 bg-[#050608]/96 transition-all duration-500 ${
          hudVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 sm:gap-3 w-full sm:w-auto">
            <InlineBottomCountdown />
            <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/20" />
            <span className="font-mono-hud text-[11px] sm:text-xs text-[#FFEC00] uppercase tracking-wider">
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
