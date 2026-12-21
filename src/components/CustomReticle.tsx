import React, { useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';

/**
 * Global cyber reticle cursor (damped cyan outer ring + glowing yellow inner dot).
 * Automatically hidden on coarse pointers, prefers-reduced-motion, fxPaused,
 * during Splash, and whenever the pointer is over the Opener ([data-cursor="opener"]).
 */
export const CustomReticle: React.FC = () => {
  const { fxPaused, reducedMotion, splashPhase } = useAppState();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const hoveringRef = useRef(false);
  const targetRef = useRef({ x: -100, y: -100 });
  const currentRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const check = () => {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const fine = window.matchMedia('(pointer: fine)').matches;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setEnabled(fine && !coarse && !prefersReduced && !reducedMotion && !fxPaused);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, [reducedMotion, fxPaused]);

  useEffect(() => {
    if (!enabled || splashPhase !== 'done') {
      setVisible(false);
      return;
    }

    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setVisible(false);
        return;
      }
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;

      const el = e.target as HTMLElement | null;
      const inOpener =
        Boolean(el?.closest('[data-cursor="opener"]')) ||
        window.location.hash === '#/opener';
      if (inOpener) {
        setVisible(false);
        return;
      }

      setVisible(true);
      hoveringRef.current = Boolean(
        el?.closest('a, button, [role="button"], input, select, textarea')
      );
    };

    const onPointerLeave = () => setVisible(false);

    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      c.x += (t.x - c.x) * 0.22;
      c.y += (t.y - c.y) * 0.22;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) translate(-50%, -50%) scale(${
          hoveringRef.current ? 1.28 : 1
        })`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [enabled, splashPhase]);

  if (!enabled || splashPhase !== 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 pointer-events-none transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Softly damped cyan outer ring (34px) */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-[34px] h-[34px] rounded-full border-2 border-[#00F0FF]/85 shadow-[0_0_12px_rgba(0,240,255,0.35)] transition-[border-color] duration-150 will-change-transform"
      />
      {/* Glowing yellow inner dot (9px) */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-[9px] h-[9px] rounded-full bg-[#FFEC00] shadow-[0_0_10px_#FFEC00] will-change-transform"
      />
    </div>
  );
};
