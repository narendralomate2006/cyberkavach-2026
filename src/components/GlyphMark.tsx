import React, { useEffect, useState } from 'react';
import { GLYPH_ASSETS } from '../data/assets';

interface GlyphMarkProps {
  className?: string;
  strokeDrawProgress?: number; // 0..1 optional stroke reveal
  title?: string;
}

export const GlyphMark: React.FC<GlyphMarkProps> = ({
  className = 'w-12 h-24 text-[#0CFF0E]',
  strokeDrawProgress,
  title = 'CyberKavach Glyph',
}) => {
  const [svgPathD, setSvgPathD] = useState<string | null>(null);
  const [viewBox, setViewBox] = useState<string>('0 0 152 314');

  useEffect(() => {
    let active = true;
    fetch(GLYPH_ASSETS.svg)
      .then((res) => (res.ok ? res.text() : ''))
      .then((text) => {
        if (!active || !text) return;
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        const svgEl = doc.querySelector('svg');
        const pathEl = doc.querySelector('path');
        const dAttr = pathEl?.getAttribute('d');
        const vbAttr = svgEl?.getAttribute('viewBox');
        if (dAttr) setSvgPathD(dAttr);
        if (vbAttr) setViewBox(vbAttr);
      })
      .catch(() => {
        // fallback handled via img below
      });
    return () => {
      active = false;
    };
  }, []);

  if (!svgPathD) {
    return (
      <img
        src={GLYPH_ASSETS.pngTransparent}
        alt={title}
        className={className}
      />
    );
  }

  const isDrawing = typeof strokeDrawProgress === 'number' && strokeDrawProgress < 1;
  const dashTotal = 2600;
  const dashOffset =
    typeof strokeDrawProgress === 'number' ? Math.max(0, dashTotal * (1 - strokeDrawProgress)) : 0;

  return (
    <svg
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label={title}
      fill="none"
    >
      <path
        d={svgPathD}
        fill={isDrawing ? 'transparent' : 'currentColor'}
        fillOpacity={
          typeof strokeDrawProgress === 'number'
            ? Math.max(0, Math.min(1, (strokeDrawProgress - 0.65) / 0.35))
            : 1
        }
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth={isDrawing ? 3.2 : 1.5}
        strokeLinejoin="round"
        strokeDasharray={typeof strokeDrawProgress === 'number' ? dashTotal : undefined}
        strokeDashoffset={typeof strokeDrawProgress === 'number' ? dashOffset : undefined}
      />
    </svg>
  );
};
