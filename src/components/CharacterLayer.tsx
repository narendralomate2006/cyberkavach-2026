import React, { useId, useState } from 'react';
import type { CharacterAsset } from '../data/assets';
import type { SceneMood } from '../data/events';
import { useAppState } from '../context/AppStateContext';

interface CharacterLayerProps {
  character: CharacterAsset;
  mood?: SceneMood;
  depth?: 'front' | 'mid' | 'back';
  rimSide?: 'left' | 'right';
  silhouettePhase?: 'hidden' | 'rim-only' | 'revealed';
  pointerOffset?: { x: number; y: number }; // -1 .. 1
  className?: string;
  heightClass?: string;
  onSelect?: (eventSlug: string) => void;
  showHoverTag?: boolean;
}

/**
 * Renders a character sprite using the full Section 5 compositing stack:
 * - Neon glow blob behind character (mix-blend-mode: screen)
 * - Ground contact shadow ellipse + animated wet-floor ripple reflection (SVG feTurbulence)
 * - Dual-tone soft-light grade matching scene mood (Yellow Dawn vs Night Neon)
 * - One-sided directional neon rim light (cyan on left, magenta on right; none on opposite edge)
 * - Depth scaling + contrast/blur attenuation so deeper characters sit naturally in fog
 * - Idle breathing, cursor 3D tilt (max 3 deg), hologram entrance, and interactive hover tag
 */
export const CharacterLayer: React.FC<CharacterLayerProps> = ({
  character,
  mood = 'night-neon',
  depth = 'front',
  rimSide = 'left',
  silhouettePhase = 'revealed',
  pointerOffset = { x: 0, y: 0 },
  className = '',
  heightClass = 'h-[340px] sm:h-[430px] lg:h-[520px]',
  onSelect,
  showHoverTag = true,
}) => {
  const { fxPaused, reducedMotion } = useAppState();
  const [hovered, setHovered] = useState(false);
  const filterId = useId().replace(/:/g, '');

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const src = isMobile ? character.mobileWebp : character.desktopWebp;

  const depthConfig = {
    front: { scale: 1, blurPx: 0.3, contrast: 1.08, saturate: 1.12, zIndex: 30 },
    mid: { scale: 0.94, blurPx: 0.45, contrast: 0.96, saturate: 0.96, zIndex: 20 },
    back: { scale: 0.88, blurPx: 0.65, contrast: 0.86, saturate: 0.88, zIndex: 10 },
  }[depth];

  const isDawn = mood === 'yellow-dawn';
  // One-sided directional rim: cyan on left edge, magenta on right edge (no uniform halo on opposite side)
  const rimHex = rimSide === 'left' ? '#00F0FF' : '#FF2E88';
  const rimOffsetX = rimSide === 'left' ? -2.8 : 2.8;
  const wideGlowX = rimSide === 'left' ? -10 : 10;
  const blobColor = isDawn ? (rimSide === 'left' ? '#00F0FF' : '#FF2E88') : character.accentHex;

  const tiltAllowed = !fxPaused && !reducedMotion;
  const rotateY = tiltAllowed ? pointerOffset.x * 2.8 : 0;
  const rotateX = tiltAllowed ? -pointerOffset.y * 2.2 : 0;
  const shadowShiftX = tiltAllowed ? -pointerOffset.x * 10 : 0;

  const spriteFilter =
    silhouettePhase === 'rim-only'
      ? `brightness(0) contrast(1.2) drop-shadow(${rimOffsetX}px 0 0.8px ${rimHex}) drop-shadow(${wideGlowX}px 0 14px ${rimHex})`
      : `contrast(${depthConfig.contrast}) saturate(${depthConfig.saturate}) blur(${depthConfig.blurPx}px) drop-shadow(${rimOffsetX}px 0 0.8px ${rimHex}) drop-shadow(${wideGlowX}px 0 ${
          hovered ? '20px' : '15px'
        } ${rimHex}44)`;

  const handleClick = () => {
    if (onSelect) onSelect(character.eventSlug);
  };

  return (
    <div
      className={`relative select-none flex flex-col items-center justify-end ${className}`}
      style={{ zIndex: depthConfig.zIndex }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Inline SVG turbulence filter for wet-floor ripple distortion */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id={`ripple-${filterId}`}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.02 0.14"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              {!fxPaused && !reducedMotion && (
                <animate
                  attributeName="baseFrequency"
                  dur="5s"
                  values="0.02 0.12;0.03 0.18;0.02 0.12"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Layer 4: Directional neon glow blob behind character */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-8 top-6 pointer-events-none rounded-full transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${rimSide === 'left' ? '32%' : '68%'} 45%, ${blobColor} 0%, transparent 72%)`,
          filter: 'blur(68px)',
          opacity: silhouettePhase === 'hidden' ? 0 : hovered ? 0.48 : 0.32,
          mixBlendMode: 'screen',
        }}
      />

      {/* Interactive Character Container */}
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${character.displayName} — ${character.role}. Open ${character.eventSlug}`}
        className="relative group focus-visible:outline-2 focus-visible:outline-[#00F0FF] cursor-pointer bg-transparent border-0 p-0 text-left"
        style={{
          transform: `perspective(900px) scale(${depthConfig.scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: 'transform 220ms ease-out, opacity 600ms ease-out',
          opacity: silhouettePhase === 'hidden' ? 0 : 1,
        }}
      >
        {/* Breathing & Gentle Upper-Sway Wrapper */}
        <div
          className={`relative ${heightClass} flex items-end justify-center ${
            !fxPaused && !reducedMotion ? 'fx-character-breathe' : ''
          }`}
        >
          {/* Base Sprite with Rim Light + Depth Sharpness */}
          <img
            src={src}
            alt={`${character.displayName} (${character.role})`}
            loading="eager"
            decoding="async"
            className="h-full w-auto max-w-none object-contain transition-all duration-700"
            style={{
              filter: spriteFilter,
            }}
          />

          {/* Dual-tone soft-light colour grade masked to sprite silhouette */}
          {silhouettePhase === 'revealed' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDawn
                  ? 'linear-gradient(105deg, rgba(242, 154, 46, 0.36) 0%, rgba(23, 70, 90, 0.38) 100%)'
                  : 'linear-gradient(105deg, rgba(0, 240, 255, 0.32) 0%, rgba(255, 46, 136, 0.32) 100%)',
                mixBlendMode: 'soft-light',
                WebkitMaskImage: `url(${src})`,
                maskImage: `url(${src})`,
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center bottom',
                maskPosition: 'center bottom',
              }}
            />
          )}
        </div>

        {/* Ground Contact Shadow Ellipse anchored at exact base */}
        <div
          aria-hidden="true"
          className="mx-auto -mt-2 h-4 w-[70%] rounded-full pointer-events-none relative z-20"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 75%)',
            transform: `translateX(${shadowShiftX}px)`,
            transition: 'transform 220ms ease-out',
          }}
        />

        {/* Wet-Floor Ripple Reflection positioned below ground line (visible on desktop & mobile) */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 top-full h-24 overflow-hidden pointer-events-none block"
          style={{
            opacity: silhouettePhase === 'hidden' ? 0 : 0.23,
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 88%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 88%)',
            filter: fxPaused || reducedMotion ? 'blur(2px)' : `blur(1.8px) url(#ripple-${filterId})`,
          }}
        >
          <img
            src={src}
            alt=""
            className="w-auto h-[240px] mx-auto object-contain"
            style={{ transform: 'scaleY(-1)' }}
          />
        </div>

        {/* Holographic Hover Name Tag (desktop hover / focus) */}
        {showHoverTag && silhouettePhase === 'revealed' && (
          <div
            className={`pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-40 transition-all duration-200 ${
              hovered ? 'opacity-100 -translate-y-2' : 'opacity-0 translate-y-1'
            }`}
          >
            <div className="chamfer-panel whitespace-nowrap border border-[#00F0FF]/70 bg-[#050608]/95 px-3 py-1.5 text-left shadow-[0_0_20px_rgba(0,240,255,0.3)]">
              <div className="font-mono-hud text-[10px] uppercase tracking-widest text-[#FCEE0A]">
                {character.handle}
              </div>
              <div className="font-display text-xs font-bold text-white">{character.displayName}</div>
              <div className="text-[11px] text-[#00F0FF]">{character.role}</div>
            </div>
          </div>
        )}
      </button>
    </div>
  );
};
