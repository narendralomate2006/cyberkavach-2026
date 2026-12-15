import React, { useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { CONTACT_EMAIL, GMAIL_COMPOSE_URL, SOCIAL_ONLY_CHANNELS } from '../data/channels';
import { isTodo } from '../data/helpers';
import { CyberHeading } from '../components/CyberpunkTitle';
import { EmailActions } from '../components/EmailActions';
import { MagneticButton } from '../utils/motionHelpers';

const SPONSOR_TIERS = ['Title Partner', 'Gold Sponsor', 'Silver Sponsor', 'Community Partner'];

const FAQ_ITEMS = [
  {
    q: 'Who can join CyberKavach 2026?',
    a: 'All tracks are open to students and cybersecurity learners across school, college, and open communities.',
  },
  {
    q: 'When and where is the event hosted?',
    a: `${SITE_CONFIG.datesDisplay} at ${SITE_CONFIG.venueAddress}. Exact room and clock timings are published in the official briefing updates.`,
  },
  {
    q: 'How do I register for events or QuestCon CTF?',
    a: 'Queue your tracks in the Schedule & Jack-In panel or click Register anywhere on the page to proceed to our Unstop portal.',
  },
  {
    q: 'How can companies or communities back CyberKavach?',
    a: `Connect directly with ${SITE_CONFIG.organiser} at ${SITE_CONFIG.contactEmail} for Title, Gold, Silver, and Community partnerships.`,
  },
];

export const CrewAndContact: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const hasBrochure = Boolean(
    SITE_CONFIG.sponsorshipBrochureUrl && !isTodo(SITE_CONFIG.sponsorshipBrochureUrl)
  );

  return (
    <section
      id="crew"
      aria-label="Sponsors, Venue Contact, and FAQ"
      className="relative w-full bg-[#050608] py-10 sm:py-12"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Single Wide Sponsor Banner (§8: Become a backer) */}
        <div className="panel-slab border-[#FCEE0A]/45 bg-gradient-to-r from-[#0B0F14] via-[#101822] to-[#0B0F14] p-6 sm:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 font-mono-hud text-xs text-[#FCEE0A] uppercase tracking-[0.2em]">
                <Sparkles className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
                <span>SPONSORS &bull; 2026</span>
              </div>

              <div>
                <CyberHeading as="h2" sizeClass="text-3xl sm:text-4xl lg:text-5xl">
                  BECOME A BACKER
                </CyberHeading>
              </div>

              <p className="text-base text-[#A6B4C4] max-w-xl">
                Back Pune&apos;s student-led security summit at {SITE_CONFIG.venueAddress}.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {SPONSOR_TIERS.map((tier) => (
                  <span
                    key={tier}
                    className="px-3 py-1 border border-white/20 bg-[#050608] font-mono-hud text-xs text-[#00F0FF] uppercase"
                  >
                    {tier}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <MagneticButton
                type="button"
                cursorLabel="OPEN"
                onClick={() => {
                  window.open(
                    `${GMAIL_COMPOSE_URL}&su=${encodeURIComponent('CyberKavach 2026 Sponsorship Inquiry')}`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }}
                className="chamfer-btn w-full sm:w-auto lg:w-full px-5 py-3 bg-[#FCEE0A] hover:bg-[#fff34d] text-[#050608] font-cyber text-sm uppercase tracking-wider min-h-[48px] inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(252,238,10,0.3)]"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span>PARTNER WITH US</span>
              </MagneticButton>

              {hasBrochure && (
                <a
                  href={SITE_CONFIG.sponsorshipBrochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chamfer-btn w-full sm:w-auto lg:w-full px-5 py-3 border border-[#00F0FF]/55 bg-[#050608] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>CHAPTER UPDATES</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Join the Network Panel (channels.ts) */}
        <div className="panel-plate p-6 space-y-4 border border-[#00F0FF]/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.2em]">
              <Radio className="w-4 h-4" aria-hidden="true" />
              <span>JOIN THE NETWORK</span>
            </div>
            <span className="font-mono-hud text-xs text-[#A6B4C4]">
              {CONTACT_EMAIL}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SOCIAL_ONLY_CHANNELS.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${ch.name} — ${ch.description}`}
                className="panel-hud p-3.5 border border-white/15 hover:border-[#00F0FF] transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-cyber text-sm uppercase" style={{ color: ch.accentHex }}>
                    {ch.name}
                  </span>
                  <ExternalLink
                    className="w-3.5 h-3.5 text-[#A6B4C4] group-hover:text-white shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-xs font-mono-hud text-[#EEF2F6]">{ch.description}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Bottom 2-Column Grid: Venue & Comms + FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Venue & Organiser Comms */}
          <div className="lg:col-span-5 panel-plate p-6 space-y-5">
            <div className="flex items-center gap-2 font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.2em]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>ORGANISER &bull; PCCOE PUNE</span>
            </div>

            <CyberHeading as="h3" sizeClass="text-2xl sm:text-3xl" accent="white">
              {SITE_CONFIG.organiser}
            </CyberHeading>

            <div className="space-y-4 text-sm sm:text-base text-[#EEF2F6]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FCEE0A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-white">{SITE_CONFIG.venueAddress}</p>
                  <p className="text-xs font-mono-hud text-[#A6B4C4] mt-0.5">
                    {SITE_CONFIG.datesDisplay}
                  </p>
                </div>
              </div>

              <EmailActions />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={SITE_CONFIG.mainRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-btn px-4 py-2.5 bg-[#00F0FF] hover:bg-[#3bf4ff] text-[#050608] font-mono-hud text-xs font-bold uppercase tracking-wider min-h-[44px] inline-flex items-center gap-2 transition-colors"
              >
                <span>UNSTOP PORTAL</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Concise FAQ Accordion */}
          <div className="lg:col-span-7 space-y-3">
            <div className="font-mono-hud text-xs text-[#FF2E88] uppercase tracking-[0.2em] mb-2">
              FAQ &bull; BRIEFING
            </div>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="panel-plate border border-white/15">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left min-h-[54px] cursor-pointer hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="font-display text-base sm:text-lg text-white uppercase tracking-wide">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#00F0FF] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm sm:text-base text-[#A6B4C4] border-t border-white/10 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
