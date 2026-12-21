import React, { useState } from 'react';
import { useAppState } from '../context/AppStateContext';

interface BrushTitleProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'div' | 'span';
  inverted?: boolean; // true on yellow backgrounds (#06141C fill + #FF2E88 offset)
  sizeClass?: string;
  className?: string;
}

/**
 * V4-1 Brush Headline Style:
 * - Uppercase, letter-spacing 0.07em, line-height 1
 * - skewX(-22deg) scaleY(0.86), transform-origin left bottom
 * - #FFEC00 fill (or #06141C on yellow) with hard #FF2E88 offset copy (7px, 7px), no blur
 * - Preserves hover glitch/slice feel without displacement filters
 */
export const BrushTitle: React.FC<BrushTitleProps> = ({
  text,
  as: Tag = 'h2',
  inverted = false,
  sizeClass = 'text-[clamp(44px,7vw,120px)]',
  className = '',
}) => {
  const { fxPaused, reducedMotion } = useAppState();
  const [hovered, setHovered] = useState(false);

  const fillCol = inverted ? '#06141C' : '#FFEC00';

  return (
    <Tag
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-block font-brush uppercase tracking-[0.07em] leading-none select-none ${sizeClass} ${className}`}
      style={{
        color: fillCol,
        transform: 'skewX(-22deg) scaleY(0.86)',
        transformOrigin: 'left bottom',
      }}
    >
      {/* Hard #FF2E88 offset copy behind (7px right & down, no blur) */}
      <span
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none transition-transform duration-150"
        style={{
          color: '#FF2E88',
          transform:
            hovered && !fxPaused && !reducedMotion
              ? 'translate(10px, 5px)'
              : 'translate(7px, 7px)',
          zIndex: -1,
        }}
      >
        {text}
      </span>

      {/* Foreground primary layer */}
      <span className="relative z-10 inline-block">{text}</span>
    </Tag>
  );
};
