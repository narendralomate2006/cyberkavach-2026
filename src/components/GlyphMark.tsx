import React from 'react';
import { OWASP_LOGO_ASSETS } from '../data/assets';

interface GlyphMarkProps {
  className?: string;
  strokeDrawProgress?: number; // kept optional for API compatibility
  title?: string;
}

export const GlyphMark: React.FC<GlyphMarkProps> = ({
  className = 'w-8 h-8 object-contain',
  title = 'OWASP Official Logo',
}) => {
  return (
    <img
      src={OWASP_LOGO_ASSETS.white}
      alt={title}
      className={className}
      draggable={false}
    />
  );
};
