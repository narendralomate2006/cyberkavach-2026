import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { CHARACTER_ASSETS, type CharacterAsset } from '../data/assets';
import type { CharacterId } from '../data/events';
import { useAppState } from '../context/AppStateContext';
import { sfx } from '../utils/sfx.js';

export type HoloCharacterId = Exclude<CharacterId, 'crew'>;

export interface CharacterHoloStageProps {
  character: CharacterId;
  eventKey?: string;
  accentHex?: string;
  speechLine?: string;
  onTalk?: () => void;
  onSwitchCharacter?: (id: HoloCharacterId) => void;
  compact?: boolean;
  showInfoCard?: boolean;
  heightClass?: string;
}

const SWITCHER_IDS: Array<{ id: HoloCharacterId; label: string }> = [
  { id: 'david', label: 'DAVID' },
  { id: 'lucy', label: 'LUCYNA' },
  { id: 'rebecca', label: 'REBECCA' },
  { id: 'maine', label: 'MAINE' },
];

const WATERMARK_BY_CHAR: Record<HoloCharacterId, string> = {
  david: 'SANDEVISTAN',
  lucy: 'LUCYNA',
  rebecca: 'REBECCA',
  maine: 'MAINE',
};

const GHOST_CLONES = [
  { mult: 1.0, opacity: 0.36, z: -26, tint: 'sepia(0.65) hue-rotate(18deg) saturate(1.45) brightness(0.92)' },
  { mult: 2.0, opacity: 0.24, z: -38, tint: 'sepia(0.75) hue-rotate(28deg) saturate(1.35) brightness(0.84)' },
  { mult: 3.1, opacity: 0.14, z: -48, tint: 'sepia(0.85) hue-rotate(36deg) saturate(1.2) brightness(0.76)' },
];

const GHOST_SIDES: ReadonlyArray<-1 | 1> = [-1, 1];

/**
 * Shared 4-layer Pseudo-3D Sandevistan Character Stage:
 * (a) Rotating/drifting concentric dashed neon rings + faint hex grid + large outlined watermark (translateZ(-50px))
 * (b) 3 warm/olive Sandevistan ghost/afterimage clones fanning dynamically on BOTH left & right sides
 * (c) Crisp foreground character cutout inside perspective: 900px (±5deg rotateX/rotateY)
 * (d) Optional compact bottom quote card + DAVID | LUCYNA | REBECCA | MAINE switcher pills
 */
export const CharacterHoloStage: React.FC<CharacterHoloStageProps> = ({
  character,
  eventKey,
  accentHex,
  speechLine,
  onTalk,
  onSwitchCharacter,
  compact = false,
  showInfoCard = true,
  heightClass,
}) => {
  const { fxPaused, reducedMotion } = useAppState();
  const resolvedIncoming: HoloCharacterId = character === 'crew' ? 'david' : character;

  const [activeId, setActiveId] = useState<HoloCharacterId>(resolvedIncoming);
  const [fading, setFading] = useState(false);
  const [switchBurst, setSwitchBurst] = useState(0);
  const burstRafRef = useRef<number>(0);

  const motionDisabled =
    fxPaused ||
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const triggerBurst = () => {
    if (motionDisabled) return;
    window.cancelAnimationFrame(burstRafRef.current);
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 480);
      // Peak outward fan quickly then ease back
      const val = Math.sin(p * Math.PI) * (1 - p * 0.35);
      setSwitchBurst(val);
      if (p < 1) {
        burstRafRef.current = window.requestAnimationFrame(step);
      } else {
        setSwitchBurst(0);
      }
    };
    burstRafRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => window.cancelAnimationFrame(burstRafRef.current);
  }, []);

  // Cross-fade + afterimage burst when prop character or eventKey changes (01-09 navigation)
  const prevTriggerRef = useRef<string>(`${resolvedIncoming}:${eventKey ?? ''}`);
  useEffect(() => {
    const sig = `${resolvedIncoming}:${eventKey ?? ''}`;
    if (sig === prevTriggerRef.current) return;
    prevTriggerRef.current = sig;

    triggerBurst();
    if (resolvedIncoming !== activeId) {
      setFading(true);
      const t = window.setTimeout(() => {
        setActiveId(resolvedIncoming);
        setFading(false);
      }, 110);
      return () => window.clearTimeout(t);
    }
  }, [resolvedIncoming, eventKey, activeId]);

  const asset: CharacterAsset = CHARACTER_ASSETS[activeId] || CHARACTER_ASSETS.david;
  const ringColor = accentHex || asset.accentHex;
  const watermarkText = WATERMARK_BY_CHAR[activeId];

  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetPtr = useRef({ x: 0, y: 0 });
  const currentPtr = useRef({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [ringAngle, setRingAngle] = useState(0);

  useEffect(() => {
    if (motionDisabled) {
      targetPtr.current = { x: 0, y: 0 };
      currentPtr.current = { x: 0, y: 0 };
      setTilt({ x: 0, y: 0 });
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      const tSec = now * 0.001;
      // Autonomous pseudo-3D orbit only (never tracks or attracts toward the cursor)
      targetPtr.current.x = Math.sin(tSec * 1.15) * 0.72;
      targetPtr.current.y = Math.cos(tSec * 0.85) * 0.45;
      const c = currentPtr.current;
      const t = targetPtr.current;
      c.x += (t.x - c.x) * 0.14;
      c.y += (t.y - c.y) * 0.14;
      setTilt({ x: c.x, y: c.y });
      setRingAngle((tSec * 10) % 360);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [motionDisabled]);

  const switchTo = (id: HoloCharacterId) => {
    if (id === activeId) return;
    sfx.playUiSwitch();
    triggerBurst();
    setFading(true);
    window.setTimeout(() => {
      setActiveId(id);
      setFading(false);
      onSwitchCharacter?.(id);
    }, 110);
  };

  const rotY = motionDisabled ? 0 : tilt.x * 5;
  const rotX = motionDisabled ? 0 : -tilt.y * 5;
  const bgX = motionDisabled ? 0 : tilt.x * -10;
  const bgY = motionDisabled ? 0 : tilt.y * -8;
  const charX = motionDisabled ? 0 : tilt.x * 8;
  const charY = motionDisabled ? 0 : tilt.y * 6;

  return (
    <div
      ref={containerRef}
      className={`relative w-full flex flex-col sm:flex-row sm:items-end justify-end sm:justify-center overflow-visible select-none ${
        heightClass ? heightClass : compact ? 'h-52' : 'min-h-[380px] sm:h-[460px] lg:h-[560px]'
      }`}
      style={{ perspective: '900px' }}
    >
      <div
        className={`relative w-full ${
          showInfoCard ? 'h-[310px] sm:h-full' : 'h-full'
        } flex items-end justify-center transition-opacity duration-200 ${
          fading ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* LAYER (a): Rotating concentric dashed rings + faint hex grid + outlined watermark (translateZ(-50px)) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            transform: `translate3d(${bgX}px, ${bgY}px, -50px)`,
          }}
        >
          <svg
            viewBox="0 0 420 420"
            className={
              compact
                ? 'w-44 h-auto opacity-35'
                : heightClass
                  ? 'w-[280px] sm:w-[330px] h-auto opacity-28'
                  : 'w-[300px] sm:w-[390px] lg:w-[440px] h-auto opacity-30'
            }
          >
            {/* Faint hexagonal grid frame */}
            <g
              stroke="#00F0FF"
              strokeWidth="0.9"
              fill="none"
              opacity="0.28"
              transform={`rotate(${-ringAngle * 0.45} 210 210)`}
            >
              <polygon points="210,36 361,123 361,297 210,384 59,297 59,123" />
              <polygon points="210,76 326,143 326,277 210,344 94,277 94,143" strokeDasharray="6 6" />
            </g>

            {/* Rotating/drifting concentric dashed neon rings */}
            <g transform={`rotate(${ringAngle} 210 210)`}>
              <circle
                cx="210"
                cy="210"
                r="185"
                fill="none"
                stroke={ringColor}
                strokeWidth="1.2"
                strokeDasharray="10 8"
              />
            </g>
            <g transform={`rotate(${-ringAngle * 1.4} 210 210)`}>
              <circle
                cx="210"
                cy="210"
                r="142"
                fill="none"
                stroke="#00F0FF"
                strokeWidth="1"
                strokeDasharray="5 9"
              />
            </g>
            <g transform={`rotate(${ringAngle * 0.8} 210 210)`}>
              <circle
                cx="210"
                cy="210"
                r="98"
                fill="none"
                stroke="#FF2E88"
                strokeWidth="1"
                strokeDasharray="3 6"
              />
            </g>
          </svg>

          <div
            className={`absolute inset-x-0 text-center font-display font-black uppercase tracking-tighter leading-none select-none opacity-[0.12] ${
              compact ? 'text-[34px]' : 'text-[52px] sm:text-[78px] lg:text-[98px]'
            }`}
            style={{
              color: 'transparent',
              WebkitTextStroke: `1.5px ${ringColor}`,
            }}
          >
            {watermarkText}
          </div>
        </div>

        {/* LAYER (b): Sandevistan ghost/afterimage clones fanning symmetrically on BOTH left & right sides */}
        {GHOST_SIDES.flatMap((side) =>
          GHOST_CLONES.map((clone, idx) => {
            const scaleFactor = compact ? 0.52 : heightClass ? 0.72 : 1;
            const burstFan = switchBurst * 38;
            const spread = (12 + Math.abs(tilt.x) * 26 + burstFan) * clone.mult * scaleFactor;
            const offsetX = side * spread;
            const offsetY = (tilt.y * 5) * clone.mult * scaleFactor * side;
            return (
              <div
                key={`ghost-${side}-${idx}`}
                aria-hidden="true"
                className={`absolute inset-x-0 flex items-end justify-center pointer-events-none ${
                  compact
                    ? 'bottom-0 h-48'
                    : heightClass
                      ? 'bottom-0 h-[94%]'
                      : 'bottom-0 h-[285px] sm:bottom-8 sm:h-[390px] lg:h-[480px]'
                }`}
                style={{
                  transform: `translate3d(${offsetX}px, ${offsetY}px, ${clone.z}px) rotateY(${rotY * 0.7}deg) rotateX(${rotX * 0.7}deg)`,
                  opacity: Math.min(0.65, clone.opacity + switchBurst * 0.2),
                }}
              >
                <img
                  src={asset.desktopWebp}
                  alt=""
                  width={asset.width}
                  height={asset.height}
                  draggable={false}
                  className="h-full w-auto max-w-none object-contain"
                  style={{ filter: clone.tint }}
                />
              </div>
            );
          })
        )}

        {/* LAYER (c): Crisp foreground character cutout (±5deg rotateY / rotateX) */}
        <div
          onClick={onTalk}
          className={`relative z-20 flex items-end justify-center ${
            compact
              ? 'bottom-0 h-48'
              : heightClass
                ? 'bottom-0 h-[95%] cursor-pointer'
                : 'bottom-0 h-[295px] sm:bottom-8 sm:h-[400px] lg:h-[495px] cursor-pointer'
          }`}
          style={{
            transform: `translate3d(${charX}px, ${charY}px, 0px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <img
            src={asset.desktopWebp}
            srcSet={`${asset.mobileWebp} 350w, ${asset.desktopWebp} ${asset.width}w`}
            sizes="(max-width: 767px) 340px, 900px"
            alt={`${asset.displayName} (${asset.role})`}
            width={asset.width}
            height={asset.height}
            draggable={false}
            className="h-full w-auto max-w-none object-contain"
            style={{
              filter: `contrast(1.04) saturate(1.06) drop-shadow(-2px 0 0px #00F0FF)`,
            }}
          />
        </div>
      </div>

      {/* Bottom fog fade (decorative, pointer-events: none) */}
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050608] via-[#050608]/85 to-transparent z-20"
        />
      )}

      {/* LAYER (d): Compact bottom quote card + DAVID | LUCYNA | REBECCA | MAINE switcher pills (stacked cleanly on mobile, anchored flush on sm+) */}
      {showInfoCard && (
        <div
          className="panel-plate relative sm:absolute sm:bottom-0 sm:inset-x-4 z-30 mt-2 sm:mt-0 w-full sm:w-auto p-3 sm:p-3.5 border-l-4 border-[#FCEE0A] shadow-2xl space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onTalk}
              className="text-left cursor-pointer group flex items-center gap-2 min-w-0"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" aria-hidden="true" />
              <span className="font-mono-hud text-xs font-bold text-[#FCEE0A] uppercase tracking-wider truncate group-hover:text-white transition-colors">
                {asset.displayName} &bull; {asset.handle}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-1">
              {SWITCHER_IDS.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchTo(item.id)}
                    className={`px-2 py-1 font-mono-hud text-[10px] uppercase tracking-wider border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#FFEC00] text-[#050608] border-[#FFEC00] font-bold'
                        : 'bg-[#0B0F14] text-[#A6B4C4] border-white/15 hover:text-white hover:border-[#00F0FF]/60'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {speechLine && (
            <p
              onClick={onTalk}
              className="text-xs sm:text-sm text-[#EEF2F6] leading-snug cursor-pointer line-clamp-2"
            >
              &ldquo;{speechLine}&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
};
