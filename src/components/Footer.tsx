import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { SOCIAL_ONLY_CHANNELS } from '../data/channels';
import { ChannelIcon } from './ChannelIcon';
import { useAppState } from '../context/AppStateContext';
import { EmailActions } from './EmailActions';

const QUICK_LINKS = [
  { label: 'Opener', target: 'opener' },
  { label: 'Briefing', target: 'briefing' },
  { label: 'Night City', target: 'night-city' },
  { label: 'Schedule & Jack-In', target: 'timeline' },
  { label: 'Sponsors & Contact', target: 'crew' },
];

export const Footer: React.FC = () => {
  const { scrollToSection } = useAppState();

  return (
    <footer className="relative z-20 border-t border-white/15 bg-[#050608] text-[#A6B4C4]">
      <div className="spine-divider w-full" aria-hidden="true" />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand + Tagline */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <a
              href="https://owasppccoe.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit OWASP PCCOE (owasppccoe.in)"
              className="shrink-0 hover:opacity-90 transition-opacity"
            >
              <img
                src="./assets/logo/owasp-pccoe-logo.png"
                alt="OWASP PCCOE Logo"
                width={40}
                height={40}
                className="h-10 w-10 object-contain shrink-0 drop-shadow-[0_0_10px_rgba(255,255,255,0.25)]"
              />
            </a>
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
            {SITE_CONFIG.datesDisplay} &bull; {SITE_CONFIG.venueAddress}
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

        {/* Channels + Email (mailto + Copy + Gmail Compose) */}
        <div className="space-y-3">
          <h2 className="font-heading text-sm uppercase tracking-widest text-white">
            Join the Network
          </h2>
          <div className="flex flex-wrap gap-2">
            {SOCIAL_ONLY_CHANNELS.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${ch.name} — ${ch.description}`}
                title={`${ch.name}: ${ch.description}`}
                className="inline-flex items-center gap-2.5 px-3 py-1.5 border border-white/20 bg-[#0B0F14] hover:border-[#00F0FF] hover:brightness-125 hover:-translate-y-0.5 text-xs font-mono-hud text-white transition-all min-h-[38px]"
              >
                <ChannelIcon id={ch.id} className="w-4 h-4 shrink-0" />
                <span style={{ color: ch.accentHex }}>{ch.shortName}</span>
                <ExternalLink className="w-3 h-3 text-[#A6B4C4]" aria-hidden="true" />
              </a>
            ))}
          </div>

          <EmailActions compact />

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
