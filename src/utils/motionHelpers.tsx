import React, { useEffect, useRef, useState } from 'react';
import { useAppState } from '../context/AppStateContext';
import { audioEngine } from '../utils/audioEngine';

const SCRAMBLE_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#$%';

/**
 * 3. Scramble decode: resolves characters left to right over ~0.4s.
 */
export const ScrambleText: React.FC<{
  text: string;
  trigger?: unknown;
  className?: string;
}> = ({ text, trigger, className = '' }) => {
  const { fxPaused, reducedMotion } = useAppState();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (fxPaused || reducedMotion) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    const totalFrames = 14;
    const id = window.setInterval(() => {
      frame += 1;
      const locked = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < locked) return ch;
          return SCRAMBLE_SET[Math.floor(Math.random() * SCRAMBLE_SET.length)];
        })
        .join('');
      setDisplay(next);
      if (frame >= totalFrames) {
        window.clearInterval(id);
        setDisplay(text);
      }
    }, 28);

    return () => window.clearInterval(id);
  }, [text, trigger, fxPaused, reducedMotion]);

  return <span className={className}>{display}</span>;
};

/**
 * 2. Mask reveal lines: line-by-line clip-path reveal on intersection.
 */
export const MaskRevealLines: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  const { fxPaused, reducedMotion } = useAppState();
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (fxPaused || reducedMotion || !ref.current) {
      setShown(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.02, rootMargin: '80px 0px' }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [fxPaused, reducedMotion]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        clipPath: shown ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
        transform: shown ? 'translateY(0)' : 'translateY(14px)',
        opacity: shown ? 1 : 0,
        transition:
          fxPaused || reducedMotion
            ? 'none'
            : 'clip-path 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease',
      }}
    >
      {children}
    </div>
  );
};

/**
 * 6. Magnetic button: subtle pull toward pointer within 60px, 0.96 squash on press, UI blip if sound on.
 */
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  cursorLabel?: 'OPEN' | 'DRAG' | 'JACK IN';
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  cursorLabel = 'OPEN',
  onClick,
  ...rest
}) => {
  const { fxPaused, reducedMotion, soundEnabled } = useAppState();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (fxPaused || reducedMotion) {
      setOffset({ x: 0, y: 0 });
      return;
    }
    const onMove = (e: MouseEvent) => {
      const el = btnRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 60 + Math.max(r.width, r.height) * 0.45) {
        setOffset({ x: (dx / 60) * 6, y: (dy / 60) * 4 });
      } else if (offset.x !== 0 || offset.y !== 0) {
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [fxPaused, reducedMotion, offset.x, offset.y]);

  return (
    <button
      ref={btnRef}
      data-cursor-label={cursorLabel}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => {
        setPressed(false);
        setOffset({ x: 0, y: 0 });
      }}
      onClick={(e) => {
        audioEngine.playUiBlip(soundEnabled, 880);
        onClick?.(e);
      }}
      className={className}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${pressed ? 0.96 : 1})`,
        transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

/**
 * 4. Film-burn wipe sheet (yellow diagonal halftone wipe between stage transitions).
 */
export const FilmBurnWipe: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[85] pointer-events-none overflow-hidden"
    >
      <div
        className="fx-film-burn absolute -inset-y-12 -left-1/3 w-[140%] bg-[#EEE702] border-x-8 border-[#050608] shadow-[0_0_60px_rgba(255,46,136,0.45)]"
        style={{
          backgroundImage:
            'radial-gradient(#050608 1.5px, transparent 1.5px), linear-gradient(135deg, #EEE702 65%, #FF2E88 100%)',
          backgroundSize: '14px 14px, 100% 100%',
        }}
      />
    </div>
  );
};

/**
 * 7. Scroll-velocity skew hook (up to 6 degrees, easing back smoothly).
 */
export function useScrollVelocitySkew(maxDeg = 6): number {
  const { fxPaused, reducedMotion } = useAppState();
  const [skew, setSkew] = useState(0);

  useEffect(() => {
    if (fxPaused || reducedMotion) {
      setSkew(0);
      return;
    }
    let lastY = window.scrollY;
    let raf = 0;
    let current = 0;
    let target = 0;
    let lastSent = 0;

    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      target = Math.max(-maxDeg, Math.min(maxDeg, dy * 0.14));
    };

    const tick = () => {
      target *= 0.86;
      current += (target - current) * 0.22;
      if (Math.abs(current) > 0.04) {
        const rounded = Number(current.toFixed(2));
        if (rounded !== lastSent) {
          lastSent = rounded;
          setSkew(rounded);
        }
      } else if (lastSent !== 0) {
        lastSent = 0;
        setSkew(0);
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [fxPaused, reducedMotion, maxDeg]);

  return skew;
}

/**
 * 9. Counter flip digit with vertical flip-tick transition.
 */
export const CounterFlipDigit: React.FC<{ value: string; className?: string }> = ({
  value,
  className = '',
}) => {
  return (
    <span key={value} className={`inline-block tabular-nums ${className}`}>
      {value}
    </span>
  );
};
