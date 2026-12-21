import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAppState } from '../context/AppStateContext';
import { audioEngine } from '../utils/audioEngine';
import { sfx } from '../utils/sfx.js';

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
  const { fxPaused, reducedMotion, soundEnabled, splashPhase, terminalOpen, setTerminalOpen } = useAppState();
  const terminalOpenRef = useRef(terminalOpen);
  useEffect(() => {
    terminalOpenRef.current = terminalOpen;
  }, [terminalOpen]);
  const [cyberpsychosis, setCyberpsychosis] = useState(false);

  const konamiIdxRef = useRef(0);

  // Sync centralized SFX mute state and clean up bg-loop on unmount
  useEffect(() => {
    sfx.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      sfx.cleanup();
    };
  }, []);

  // Unlock bg-loop after user interaction if sound is enabled past the intro gate
  useEffect(() => {
    if (splashPhase !== 'done' || !soundEnabled) return;
    const unlock = () => {
      sfx.startBgLoop();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [splashPhase, soundEnabled]);

  // Tactile button click SFX for buttons/CTAs (skips automatically if a specific SFX already fired)
  useEffect(() => {
    const onBtnClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a.cyber-btn, a[role="button"]')) {
        sfx.playBtnClick();
      }
    };
    window.addEventListener('click', onBtnClick, { passive: true });
    return () => {
      window.removeEventListener('click', onBtnClick);
    };
  }, []);

  // Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion || fxPaused) return;
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });
    (window as unknown as { __ckLenis?: Lenis }).__ckLenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      if ((window as unknown as { __ckLenis?: Lenis }).__ckLenis === lenis) {
        delete (window as unknown as { __ckLenis?: Lenis }).__ckLenis;
      }
      lenis.destroy();
    };
  }, [reducedMotion, fxPaused]);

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
