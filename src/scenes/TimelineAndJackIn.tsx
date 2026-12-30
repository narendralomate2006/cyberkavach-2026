import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  ExternalLink,
  Layers,
  X,
  Zap,
} from 'lucide-react';
import {
  EVENTS,
  REGISTRABLE_EVENTS,
  isRegistrationEnabled,
  type CyberEvent,
} from '../data/events';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';
import { useAppState } from '../context/AppStateContext';
import { getGoogleCalendarUrl } from '../utils/icsExport';
import { sfx } from '../utils/sfx.js';
import { CharacterHoloStage } from '../components/CharacterHoloStage';
import { CyberHeading } from '../components/CyberpunkTitle';
import { CyberStageBackdrop } from '../components/CyberStageBackdrop';
import { EmailActions } from '../components/EmailActions';

const DAY1_SLUGS = new Set([
  'inauguration',
  'school-session',
  'college-session',
  'linux',
  'speaker-session',
]);

const TimelineCard: React.FC<{
  ev: CyberEvent;
  dayTag: 'PHASE 1' | 'PHASE 2';
  isActiveSpotlight: boolean;
  onFocus: () => void;
  onInspect: () => void;
}> = ({ ev, dayTag, isActiveSpotlight, onFocus, onInspect }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { fxPaused, reducedMotion } = useAppState();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const canRegister = isRegistrationEnabled(ev);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onFocus();
    if (fxPaused || reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={cardRef}
      data-timeline-slug={ev.slug}
      onMouseEnter={onFocus}
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 180ms ease-out, box-shadow 220ms ease',
        borderLeftColor: ev.accentHex,
        boxShadow: isActiveSpotlight ? `0 0 22px ${ev.accentHex}28` : 'none',
      }}
      className={`panel-plate border-l-4 p-3.5 sm:p-4 relative group transition-colors ${
        isActiveSpotlight ? 'border-white/40 bg-[#0e151e]' : 'hover:border-white/35'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 font-mono-hud text-xs">
            <span className="px-2 py-0.5 bg-[#050608] border border-white/15 text-[#00F0FF]">
              {dayTag}
            </span>
            <span style={{ color: ev.accentHex }} className="font-bold uppercase">
              0{ev.order} &bull; {ev.districtName}
            </span>
            {ev.isFlagship && (
              <span className="px-1.5 py-0.5 bg-[#FF2E88] text-[#050608] font-bold">
                FLAGSHIP
              </span>
            )}
          </div>

          <h3 className="font-display text-xl sm:text-2xl text-white uppercase tracking-wide">
            {ev.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onInspect}
            data-cursor-label="OPEN"
            className="px-3 py-2 border border-white/20 bg-[#050608] hover:border-[#00F0FF] text-xs font-mono-hud uppercase text-[#EEF2F6] min-h-[40px] cursor-pointer transition-colors"
          >
            STAGE
          </button>
          {canRegister && (
            <a
              href={ev.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sfx.playCommsMsg()}
              data-cursor-label="REGISTER"
              className="cyber-btn cyber-btn-compact cyber-btn-magenta font-mono-hud uppercase"
            >
              <span>REGISTER</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {/* Known schedule fields only (no SLOT INCOMING per row) */}
      {(!isTodo(ev.timeIst) || !isTodo(ev.venueHall)) && (
        <div className="mt-3 flex flex-wrap gap-2 font-mono-hud text-xs text-[#A6B4C4]">
          {!isTodo(ev.timeIst) && <span>{ev.timeIst}</span>}
          {!isTodo(ev.venueHall) && <span>&bull; {ev.venueHall}</span>}
        </div>
      )}
    </div>
  );
};

export const TimelineAndJackIn: React.FC = () => {
  const {
    selectStageEvent,
    scrollToSection,
    jackInOpen,
    setJackInOpen,
  } = useAppState();

  const [activeDayBadge, setActiveDayBadge] = useState<'PHASE 1' | 'PHASE 2'>('PHASE 1');
  const [showMobileFab, setShowMobileFab] = useState(false);
  const [spotlightSlug, setSpotlightSlug] = useState<string>(EVENTS[0].slug);
  const day2MarkerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setShowMobileFab(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Automatically sync right-hand animated spotlight to whichever Day 1 / Day 2 event is centered in viewport
  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-timeline-slug]'));
    if (cards.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const slug = visible?.target.getAttribute('data-timeline-slug');
        if (slug) setSpotlightSlug(slug);
      },
      { threshold: 0.45, rootMargin: '-18% 0px -32% 0px' }
    );
    cards.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!day2MarkerRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setActiveDayBadge(entry.isIntersecting || entry.boundingClientRect.top < 260 ? 'PHASE 2' : 'PHASE 1');
      },
      { threshold: 0.1 }
    );
    obs.observe(day2MarkerRef.current);
    return () => obs.disconnect();
  }, []);

  const spotlightEvent = EVENTS.find((ev) => ev.slug === spotlightSlug) || EVENTS[0];
  const spotlightDay = DAY1_SLUGS.has(spotlightEvent.slug) ? 'PHASE 1' : 'PHASE 2';
  const inspectEventInStage = (slug: string) => {
    selectStageEvent(slug, true);
    scrollToSection('night-city');
  };

  const renderWizardBody = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.2em]">
            EVENT REGISTRATION &bull; {SITE_CONFIG.datesDisplay}
          </div>
          <CyberHeading as="h3" sizeClass="text-2xl sm:text-3xl">
            REGISTER FOR EVENTS
          </CyberHeading>
        </div>
        <span className="px-3 py-1 bg-[#FF2E88] text-[#050608] font-mono-hud text-xs font-bold whitespace-nowrap">
          {REGISTRABLE_EVENTS.length} OPEN
        </span>
      </div>

      <p className="font-mono-hud text-xs text-[#A6B4C4] leading-relaxed">
        Click any event below to open its registration form directly.
      </p>

      {/* Direct One-by-One Registration Links (5 Registrable Events Only) */}
      <div className="space-y-2.5">
        {REGISTRABLE_EVENTS.map((ev) => {
          const isDay1 = DAY1_SLUGS.has(ev.slug);
          return (
            <a
              key={ev.slug}
              href={ev.registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sfx.playCommsMsg()}
              onMouseEnter={() => setSpotlightSlug(ev.slug)}
              data-cursor-label="REGISTER"
              style={{ borderLeftColor: ev.accentHex }}
              className="group flex items-center justify-between gap-3 px-3.5 py-3 bg-[#050608] border border-white/20 border-l-4 hover:border-[#00F0FF] hover:bg-[#0e151e] transition-all min-h-[52px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="font-mono-hud text-xs font-bold shrink-0"
                  style={{ color: ev.accentHex }}
                >
                  0{ev.order}
                </span>
                <span className="font-display text-base sm:text-lg text-white uppercase tracking-wide truncate group-hover:text-[#00F0FF] transition-colors">
                  {ev.title}
                </span>
                <span className="font-mono-hud text-[10px] px-1.5 py-0.5 border border-white/15 text-[#A6B4C4] shrink-0">
                  {isDay1 ? 'P1' : 'P2'}
                </span>
                {ev.isFlagship && (
                  <span className="hidden sm:inline-block font-mono-hud text-[10px] px-1.5 py-0.5 bg-[#FF2E88] text-[#050608] font-bold shrink-0">
                    FLAGSHIP
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FF2E88]/15 border border-[#FF2E88]/60 group-hover:bg-[#FF2E88] group-hover:text-[#050608] font-mono-hud text-[11px] font-bold uppercase text-[#FF2E88] transition-colors shrink-0">
                <span>REGISTER</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </span>
            </a>
          );
        })}
      </div>

      {/* Calendar Action */}
      <div className="pt-2">
        <a
          href={getGoogleCalendarUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="cyber-btn cyber-btn-ghost w-full font-mono-hud uppercase tracking-wider min-h-[46px]"
        >
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          <span>ADD TO GOOGLE CALENDAR</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );

  return (
    <section
      id="timeline"
      aria-label="Schedule and Jack-In Registration"
      className="relative w-full bg-[#050608] border-b border-white/15 py-10 sm:py-12"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left 55% (7 cols): Vertical Neon Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div>
              <div className="cyber-subtitle text-xs sm:text-sm">
                SCHEDULE &bull; {SITE_CONFIG.datesDisplay}
              </div>
              <CyberHeading as="h2" sizeClass="text-3xl sm:text-4xl">
                MONTH-LONG GRID
              </CyberHeading>
            </div>

            <span className="px-3.5 py-1.5 border border-[#00F0FF] bg-[#0B0F14] font-cyber text-sm text-[#00F0FF] tracking-wider">
              {activeDayBadge}
            </span>
          </div>

          {EVENTS.some((ev) => isTodo(ev.timeIst) || isTodo(ev.venueHall)) && (
            <div className="panel-hud px-4 py-2.5 border-l-4 border-[#FCEE0A] font-mono-hud text-xs text-[#EEF2F6]">
              Exact IST clock slots and room halls are being finalized. Join WhatsApp Channel for schedule alerts.
            </div>
          )}

          <div className="relative pl-6 sm:pl-8 space-y-3 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#FCEE0A] before:via-[#00F0FF] before:to-[#FF2E88]">
            {EVENTS.map((ev) => {
              const isDay1 = DAY1_SLUGS.has(ev.slug);
              const showDay2Divider = ev.slug === 'questcon-ctf';
              return (
                <React.Fragment key={ev.slug}>
                  {showDay2Divider && (
                    <div
                      ref={day2MarkerRef}
                      className="pt-3 pb-1 flex items-center gap-3 font-mono-hud text-xs text-[#FF2E88] uppercase tracking-[0.22em]"
                    >
                      <Layers className="w-4 h-4" aria-hidden="true" />
                      <span>PHASE 2 &bull; CTF &amp; FINALS</span>
                    </div>
                  )}
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[23px] sm:-left-[31px] top-6 w-3 h-3 rounded-full border-2 border-[#050608]"
                      style={{ backgroundColor: ev.accentHex }}
                    />
                    <TimelineCard
                      ev={ev}
                      dayTag={isDay1 ? 'PHASE 1' : 'PHASE 2'}
                      isActiveSpotlight={spotlightSlug === ev.slug}
                      onFocus={() => setSpotlightSlug(ev.slug)}
                      onInspect={() => inspectEventInStage(ev.slug)}
                    />
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right 45% (5 cols): Sticky Desktop Jack-In Panel + Live 9-Event Animated Spotlight */}
        <aside className="hidden lg:flex lg:col-span-5 sticky top-20 flex-col gap-4">
          <div className="panel-slab p-5 border-[#00F0FF]/40 shadow-2xl">
            {renderWizardBody()}
          </div>

          <div
            className="panel-plate relative min-h-[340px] overflow-hidden border p-5 flex flex-col justify-between transition-colors duration-300"
            style={{ borderColor: `${spotlightEvent.accentHex}66` }}
          >
            <CyberStageBackdrop
              accentHex={spotlightEvent.accentHex}
              districtTag={spotlightEvent.districtName}
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span
                className="px-2.5 py-0.5 font-mono-hud text-xs font-bold bg-[#050608] border"
                style={{
                  color: spotlightEvent.accentHex,
                  borderColor: `${spotlightEvent.accentHex}66`,
                }}
              >
                {spotlightDay} &bull; 0{spotlightEvent.order}
              </span>
            </div>

            <div className="relative z-10 grid grid-cols-12 items-end gap-2 pt-3">
              <div className="relative z-20 col-span-7 space-y-2 pb-2">
                <div className="font-mono-hud text-xs text-[#A6B4C4] uppercase">
                  {spotlightEvent.districtName}
                </div>
                <CyberHeading as="h3" sizeClass="text-2xl xl:text-3xl">
                  {spotlightEvent.title}
                </CyberHeading>
                <p className="text-sm text-[#EEF2F6] leading-snug">{spotlightEvent.pitch}</p>
                <button
                  type="button"
                  onClick={() => inspectEventInStage(spotlightEvent.slug)}
                  className="inline-block font-mono-hud text-xs text-[#00F0FF] hover:text-[#FCEE0A] uppercase tracking-wider cursor-pointer pt-1"
                >
                  OPEN STAGE &rarr;
                </button>
              </div>

              <div className="relative z-10 col-span-5 h-56 flex items-end justify-center overflow-visible">
                <CharacterHoloStage
                  character={spotlightEvent.guideCharacter}
                  eventKey={spotlightEvent.slug}
                  accentHex={spotlightEvent.accentHex}
                  compact
                  showInfoCard={false}
                />
              </div>
            </div>

            {/* 9-Segment Animated Day 1 / Day 2 Progress Rail */}
            <div className="relative z-20 pt-3 border-t border-white/15 flex items-center gap-1.5">
              {EVENTS.map((ev) => (
                <button
                  key={ev.slug}
                  type="button"
                  aria-label={`Preview ${ev.title}`}
                  onClick={() => setSpotlightSlug(ev.slug)}
                  className="flex-1 h-1.5 transition-all cursor-pointer"
                  style={{
                    backgroundColor:
                      ev.slug === spotlightEvent.slug ? ev.accentHex : 'rgba(255,255,255,0.18)',
                  }}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Floating Register Action Bar (visible once scrolled) */}
      {showMobileFab && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40">
          <button
            type="button"
            onClick={() => {
              sfx.playCommsMsg();
              setJackInOpen(true);
            }}
            className="cyber-btn cyber-btn-magenta w-full font-cyber uppercase tracking-wider min-h-[48px] !justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>REGISTER FOR EVENTS</span>
            </span>
            <span className="font-mono-hud text-xs font-bold bg-[#050608] text-[#FCEE0A] px-2 py-0.5">
              {REGISTRABLE_EVENTS.length} OPEN
            </span>
          </button>
        </div>
      )}

      {/* Slide-Over Jack-In Wizard Modal/Drawer (Desktop & Mobile) */}
      {jackInOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CyberKavach Jack-In Registration"
          className="fixed inset-0 z-[80] flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setJackInOpen(false)}
        >
          <div
            className="w-full max-w-lg h-full bg-[#050608] border-l border-[#FF2E88]/50 p-6 overflow-y-auto flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex justify-end mb-3">
                <button
                  type="button"
                  onClick={() => setJackInOpen(false)}
                  aria-label="Close registration drawer"
                  className="p-2 border border-white/20 bg-[#0B0F14] text-white hover:border-[#FF2E88] min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderWizardBody()}
            </div>

            <div className="pt-6 mt-6 border-t border-white/15 space-y-2">
              <div className="font-mono-hud text-xs text-[#A6B4C4]">
                Organised by {SITE_CONFIG.organiser}
              </div>
              <EmailActions compact />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
