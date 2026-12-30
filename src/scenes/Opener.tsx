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

export const Opener: React.FC = () => {
  const { fxPaused, reducedMotion, scrollToSection, splashPhase } = useAppState();
  const introStarted = splashPhase === 'done';
  const [mosaicProgress, setMosaicProgress] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [dawnLocked, setDawnLocked] = useState(false);
  const [pointerHeld, setPointerHeld] = useState(false);
  const [titleBuilt, setTitleBuilt] = useState(() => reducedMotion || fxPaused);
  const [hudVisible, setHudVisible] = useState(() => reducedMotion || fxPaused);

  const sectionRef = useRef<HTMLElement | null>(null);
  const artWrapRef = useRef<HTMLDivElement | null>(null);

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

  const showDawn = dawnLocked || pointerHeld;

  return (
    <section
      id="opener"
      data-cursor="opener"
      ref={sectionRef}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        setPointerHeld(true);
      }}
      onPointerUp={() => setPointerHeld(false)}
      onPointerCancel={() => setPointerHeld(false)}
      onPointerLeave={() => setPointerHeld(false)}
      className="relative h-[calc(100vh-4rem)] min-h-[580px] max-h-[1040px] w-full overflow-hidden bg-[#050608] flex flex-col justify-between select-none"
    >
      {/* LAYER 0: Razor-sharp native <img> keyart layers (zero blur, zero WebGL mipmap softening) */}
      <div
        ref={artWrapRef}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <img
          src="./assets/keyart-night-neon-sharp.webp"
          alt=""
          width={2000}
          height={1125}
          decoding="sync"
          loading="eager"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-top"
          style={{
            opacity: showDawn ? 0 : 1,
            transition: reducedMotion || fxPaused ? 'none' : 'opacity 220ms ease-out',
          }}
        />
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
            opacity: showDawn ? 1 : 0,
            transition: reducedMotion || fxPaused ? 'none' : 'opacity 220ms ease-out',
          }}
        />
      </div>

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
