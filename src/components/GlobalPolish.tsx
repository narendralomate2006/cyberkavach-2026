import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppState } from '../context/AppStateContext';
import { audioEngine } from '../utils/audioEngine';

gsap.registerPlugin(ScrollTrigger);

const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export const GlobalPolish: React.FC = () => {
  const { fxPaused, reducedMotion, soundEnabled, terminalOpen, setTerminalOpen } = useAppState();
  const terminalOpenRef = useRef(terminalOpen);
  useEffect(() => {
    terminalOpenRef.current = terminalOpen;
  }, [terminalOpen]);
  const [cyberpsychosis, setCyberpsychosis] = useState(false);
  const [isDesktopCursor, setIsDesktopCursor] = useState(false);
  const [hasMouseMoved, setHasMouseMoved] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const lightPoolRef = useRef<HTMLDivElement | null>(null);
  const konamiIdxRef = useRef(0);

  // Sync audio engine when HUD Sound toggle changes
  useEffect(() => {
    audioEngine.unlockAndStartAmbient(soundEnabled);
  }, [soundEnabled]);

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion || fxPaused) return;
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion, fxPaused]);

  // Desktop morphing crosshair/ring cursor + light pool + interactive UI click blip
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const checkDesktop = () => {
      const fine = window.matchMedia('(pointer: fine)').matches;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      setIsDesktopCursor(fine && !coarse && window.innerWidth >= 768);
    };
    checkDesktop();
    window.addEventListener('resize', checkDesktop);

    const onMove = (e: MouseEvent) => {
      setHasMouseMoved(true);
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      if (lightPoolRef.current && !fxPaused && !reducedMotion) {
        lightPoolRef.current.style.transform = `translate3d(${e.clientX - 180}px, ${e.clientY - 180}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      const labeledEl = target?.closest('[data-cursor-label]') as HTMLElement | null;
      const customLabel = labeledEl?.getAttribute('data-cursor-label') || null;
      const interactive = Boolean(
        customLabel || target?.closest('a, button, [role="button"], input, summary'),
      );
      setHoverInteractive(interactive);
      setCursorLabel(customLabel);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button')) {
        audioEngine.playUiBlip(soundEnabled, 820);
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    return () => {
      window.removeEventListener('resize', checkDesktop);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('click', onClick);
    };
  }, [fxPaused, reducedMotion, soundEnabled]);

  // Ctrl+K / Backtick -> Jack-In Terminal toggle + Konami Code -> 3s Cyberpsychosis Easter Egg
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = Boolean(
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable),
      );

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen(!terminalOpenRef.current);
        return;
      }

      if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '`') {
        e.preventDefault();
        setTerminalOpen(!terminalOpenRef.current);
        return;
      }

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const expected = KONAMI_SEQ[konamiIdxRef.current];
      if (key === expected) {
        konamiIdxRef.current += 1;
        if (konamiIdxRef.current === KONAMI_SEQ.length) {
          konamiIdxRef.current = 0;
          setCyberpsychosis(true);
          audioEngine.playBassHit(soundEnabled);
          document.documentElement.classList.add('cyberpsychosis-mode');
          setTimeout(() => {
            setCyberpsychosis(false);
            document.documentElement.classList.remove('cyberpsychosis-mode');
          }, 3000);
        }
      } else {
        konamiIdxRef.current = key === KONAMI_SEQ[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('cyberpsychosis-mode');
    };
  }, [soundEnabled, setTerminalOpen]);

  return (
    <>
      {/* Cursor-following neon light pool */}
      {isDesktopCursor && hasMouseMoved && !fxPaused && !reducedMotion && (
        <div
          ref={lightPoolRef}
          aria-hidden="true"
          className="fixed top-0 left-0 w-[360px] h-[360px] rounded-full pointer-events-none z-[5] opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(0,240,255,0.28) 0%, rgba(255,46,136,0.12) 45%, transparent 72%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Desktop Morphing Crosshair / Action-Label Cursor */}
      {isDesktopCursor && hasMouseMoved && !fxPaused && !reducedMotion && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className="fixed top-0 left-0 z-[95] pointer-events-none"
        >
          <div
            className={`transition-all duration-150 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${
              cursorLabel
                ? 'px-2.5 py-1 rounded-sm border border-[#FCEE0A] bg-[#06141C]/90 text-[#FCEE0A] font-mono-hud text-xs tracking-wider shadow-[0_0_16px_rgba(252,238,10,0.45)]'
                : hoverInteractive
                  ? 'w-9 h-9 rounded-full border border-[#FF2E88] bg-[#FF2E88]/10'
                  : 'w-5 h-5 rounded-full border border-[#00F0FF]/80'
            }`}
          >
            {cursorLabel ? (
              <span>{cursorLabel}</span>
            ) : (
              <span className="w-1 h-1 rounded-full bg-[#FCEE0A]" />
            )}
          </div>
        </div>
      )}

      {/* Konami Code Reward Banner */}
      {cyberpsychosis && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[96] panel-plate border-2 border-[#FF2E88] bg-[#050608]/95 px-5 py-3 shadow-[0_0_30px_rgba(255,46,136,0.65)]"
        >
          <div className="font-mono-hud text-xs uppercase tracking-widest text-[#FCEE0A]">
            &bull; KONAMI OVERRIDE DETECTED
          </div>
          <div className="font-display text-sm text-[#FF2E88] uppercase">
            CYBERPSYCHOSIS MODE &bull; +1337 STREET CRED
          </div>
        </div>
      )}
    </>
  );
};
