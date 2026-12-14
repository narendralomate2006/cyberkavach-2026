import React from 'react';
import { Instagram, Mail, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';
import { useAppState } from '../context/AppStateContext';

const QUICK_LINKS = [
  { label: 'Opener', target: 'opener' },
  { label: 'Briefing', target: 'briefing' },
  { label: 'Night City', target: 'night-city' },
  { label: 'Schedule & Jack-In', target: 'timeline' },
  { label: 'Sponsors & FAQ', target: 'crew' },
];

export const Footer: React.FC = () => {
  const { scrollToSection } = useAppState();
  const hasInstagram = Boolean(SITE_CONFIG.socials.instagram && !isTodo(SITE_CONFIG.socials.instagram));

  return (
    <footer className="relative z-20 border-t border-white/15 bg-[#050608] text-[#A6B4C4]">
      <div className="spine-divider w-full" aria-hidden="true" />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand + Tagline */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="./assets/logo/glyph-green-transparent.png"
              alt="CyberKavach glyph"
              width={36}
              height={48}
              className="h-11 w-auto object-contain drop-shadow-[0_0_10px_rgba(34,255,46,0.5)]"
            />
            <div>
              <p className="font-display text-lg text-white tracking-wider">
                CYBERKAVACH <span className="text-[#00F0FF]">2026</span>
              </p>
              <p className="font-mono-hud text-xs text-[#FCEE0A] uppercase tracking-widest">
                {SITE_CONFIG.organiser}
              </p>
            </div>
          </div>
          <p className="text-base text-[#EEF2F6] font-medium">{SITE_CONFIG.taglinePrimary}</p>
          <p className="text-sm text-[#A6B4C4]">
            {SITE_CONFIG.taglineTertiary} &middot; {SITE_CONFIG.venueAddress}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="font-heading text-sm uppercase tracking-widest text-white mb-3">
            Sector Directory
          </h2>
          <ul className="grid grid-cols-2 gap-y-1.5 gap-x-4">
            {QUICK_LINKS.map((link) => (
              <li key={link.target}>
                <a
                  href={`#${link.target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(link.target);
                  }}
                  className="inline-flex items-center text-sm text-[#A6B4C4] hover:text-[#00F0FF] py-1 min-h-[36px] transition-colors"
                >
                  <span className="text-[#00F0FF] mr-2 font-mono-hud">&gt;</span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Socials & Contact */}
        <div className="space-y-3">
          <h2 className="font-heading text-sm uppercase tracking-widest text-white">
            Active Channels
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {hasInstagram && (
              <a
                href={SITE_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-btn inline-flex items-center gap-2 px-4 py-2.5 border border-[#FF2E88]/60 bg-[#0B0F14] text-white hover:bg-[#FF2E88]/15 text-sm min-h-[44px] transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#FF2E88]" aria-hidden="true" />
                <span>Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#A6B4C4]" aria-hidden="true" />
              </a>
            )}

            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="chamfer-btn inline-flex items-center gap-2 px-4 py-2.5 border border-[#00F0FF]/50 bg-[#0B0F14] text-white hover:bg-[#00F0FF]/15 text-sm min-h-[44px] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
              <span>{SITE_CONFIG.contactEmail}</span>
            </a>
          </div>
          <p className="font-mono-hud text-xs text-[#A6B4C4]">
            Press <kbd className="px-1.5 py-0.5 bg-[#0B0F14] border border-white/20 text-[#00F0FF]">Ctrl+K</kbd> or{' '}
            <kbd className="px-1.5 py-0.5 bg-[#0B0F14] border border-white/20 text-[#00F0FF]">`</kbd> for terminal shell.
          </p>
        </div>
      </div>

      {/* Attribution & Copyright Bar */}
      <div className="border-t border-white/10 bg-[#050608] py-4 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-2 text-xs text-[#A6B4C4]">
          <p>{SITE_CONFIG.creditLine}</p>
          <p className="font-mono-hud text-[#EEF2F6]">
            &copy; 2026 {SITE_CONFIG.organiser} &middot; Built by OWASP PCCOE
          </p>
        </div>
      </div>
    </footer>
  );
};
