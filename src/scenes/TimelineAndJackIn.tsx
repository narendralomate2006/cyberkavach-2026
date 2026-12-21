import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  ExternalLink,
  Layers,
  Plus,
  X,
  Zap,
} from 'lucide-react';
import { EVENTS, type CyberEvent } from '../data/events';
import { CHARACTER_ASSETS } from '../data/assets';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';
import { useAppState } from '../context/AppStateContext';
import { getGoogleCalendarUrl } from '../utils/icsExport';
import { CharacterLayer } from '../components/CharacterLayer';
import { CyberHeading } from '../components/CyberpunkTitle';
import { CyberStageBackdrop } from '../components/CyberStageBackdrop';
import { EmailActions } from '../components/EmailActions';
import { MagneticButton } from '../utils/motionHelpers';

const DAY1_SLUGS = new Set([
  'inauguration',
  'school-session',
  'college-session',
  'linux',
  'speaker-session',
]);

const TimelineCard: React.FC<{
  ev: CyberEvent;
  dayTag: 'DAY 1' | 'DAY 2';
  selected: boolean;
  isActiveSpotlight: boolean;
  onFocus: () => void;
  onToggle: () => void;
  onInspect: () => void;
}> = ({ ev, dayTag, selected, isActiveSpotlight, onFocus, onToggle, onInspect }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { fxPaused, reducedMotion } = useAppState();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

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
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={selected}
            className={`px-3 py-2 text-xs font-mono-hud uppercase min-h-[40px] inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
              selected
                ? 'bg-[#0CFF0E] text-[#050608] border-[#0CFF0E] font-bold'
                : 'bg-[#0B0F14] text-[#FCEE0A] border-[#FCEE0A]/45 hover:bg-[#FCEE0A]/15'
            }`}
          >
            {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{selected ? 'QUEUED' : 'ADD'}</span>
          </button>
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
    selectedEvents,
    toggleSelectedEvent,
    selectStageEvent,
    scrollToSection,
    jackInOpen,
    setJackInOpen,
    fxPaused,
    reducedMotion,
  } = useAppState();

  const [activeDayBadge, setActiveDayBadge] = useState<'DAY 1' | 'DAY 2'>('DAY 1');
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
        setActiveDayBadge(entry.isIntersecting || entry.boundingClientRect.top < 260 ? 'DAY 2' : 'DAY 1');
      },
      { threshold: 0.1 }
    );
    obs.observe(day2MarkerRef.current);
    return () => obs.disconnect();
  }, []);

  const queuedObjects = EVENTS.filter((ev) => selectedEvents.includes(ev.slug));
  const spotlightEvent = EVENTS.find((ev) => ev.slug === spotlightSlug) || EVENTS[0];
  const spotlightAsset =
    spotlightEvent.guideCharacter === 'crew'
      ? CHARACTER_ASSETS.david
      : CHARACTER_ASSETS[spotlightEvent.guideCharacter];
  const spotlightDay = DAY1_SLUGS.has(spotlightEvent.slug) ? 'DAY 1' : 'DAY 2';
  const inspectEventInStage = (slug: string) => {
    selectStageEvent(slug, true);
    scrollToSection('night-city');
  };

  const renderWizardBody = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
        <div>
          <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.2em]">
            JACK-IN PASS &bull; {SITE_CONFIG.datesDisplay}
          </div>
          <CyberHeading as="h3" sizeClass="text-2xl sm:text-3xl">
            BUILD YOUR QUEUE
          </CyberHeading>
        </div>
        <span className="px-3 py-1 bg-[#FF2E88] text-[#050608] font-mono-hud text-xs font-bold">
          {selectedEvents.length} / 9 SELECTED
        </span>
      </div>

      {/* Quick Toggle Chips for All 9 Events with FLIP layout transitions & Day 1/Day 2 badges */}
      <div className="flex flex-wrap gap-2">
        {EVENTS.map((ev) => {
          const isIn = selectedEvents.includes(ev.slug);
          const isDay1 = DAY1_SLUGS.has(ev.slug);
          return (
            <motion.button
              key={ev.slug}
              layout={!reducedMotion && !fxPaused}
              transition={{ duration: 0.2 }}
              type="button"
              onClick={() => toggleSelectedEvent(ev.slug)}
              className={`px-3 py-1.5 font-mono-hud text-xs uppercase border min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isIn
                  ? 'bg-[#00F0FF] text-[#050608] border-[#00F0FF] font-bold'
                  : 'bg-[#050608] text-[#EEF2F6] border-white/20 hover:border-[#00F0FF]'
              }`}
            >
              <span>0{ev.order}</span>
              <span>{ev.title}</span>
              <span className={`text-[10px] px-1 ${isIn ? 'bg-[#050608]/20' : 'text-[#A6B4C4]/75'}`}>
                {isDay1 ? 'D1' : 'D2'}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Queue Slots (Animated FLIP chips + Day 1 / Day 2 conflict indicator) */}
      {selectedEvents.length > 0 && (
        <div className="p-3 bg-[#050608]/80 border border-white/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-hud text-[11px]">
            <span className="text-[#00F0FF]">
              DAY 1: {queuedObjects.filter((e) => DAY1_SLUGS.has(e.slug)).length} &bull; DAY 2:{' '}
              {queuedObjects.filter((e) => !DAY1_SLUGS.has(e.slug)).length}
            </span>
            {(queuedObjects.filter((e) => DAY1_SLUGS.has(e.slug)).length > 1 ||
              queuedObjects.filter((e) => !DAY1_SLUGS.has(e.slug)).length > 1) && (
              <span className="text-[#FCEE0A]">SAME-DAY TRACKS QUEUED</span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <AnimatePresence mode="popLayout">
              {queuedObjects.map((ev) => (
                <motion.span
                  key={ev.slug}
                  layout={!reducedMotion && !fxPaused}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className="px-2 py-0.5 bg-[#0B0F14] border border-[#00F0FF]/45 font-mono-hud text-[11px] text-white inline-flex items-center gap-1"
                >
                  <span>0{ev.order} {ev.title}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${ev.title}`}
                    onClick={() => toggleSelectedEvent(ev.slug)}
                    className="text-[#FF2E88] hover:text-white cursor-pointer ml-1"
                  >
                    &times;
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Primary Action Buttons */}
      <div className="space-y-2.5 pt-2">
        <MagneticButton
          type="button"
          cursorLabel="JACK IN"
          onClick={() => window.open(SITE_CONFIG.mainRegistrationUrl, '_blank', 'noopener,noreferrer')}
          className="chamfer-btn w-full px-5 py-3 bg-[#FF2E88] hover:bg-[#ff4697] text-[#050608] font-cyber text-sm uppercase tracking-wider min-h-[48px] flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(255,46,136,0.4)] cursor-pointer"
        >
          <Zap className="w-4 h-4" aria-hidden="true" />
          <span>REGISTER NOW</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </MagneticButton>

        <a
          href={getGoogleCalendarUrl(queuedObjects[0])}
          target="_blank"
          rel="noopener noreferrer"
          className="chamfer-btn w-full px-5 py-3 border border-[#00F0FF]/55 bg-[#050608] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[46px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          <span>ADD TO GOOGLE CALENDAR ({queuedObjects.length})</span>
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
              <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-[0.2em]">
                SCHEDULE &bull; {SITE_CONFIG.datesDisplay}
              </div>
              <CyberHeading as="h2" sizeClass="text-3xl sm:text-4xl">
                TWO-DAY GRID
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
                      <span>DAY 2 &bull; CTF &amp; FINALS</span>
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
                      dayTag={isDay1 ? 'DAY 1' : 'DAY 2'}
                      selected={selectedEvents.includes(ev.slug)}
                      isActiveSpotlight={spotlightSlug === ev.slug}
                      onFocus={() => setSpotlightSlug(ev.slug)}
                      onToggle={() => toggleSelectedEvent(ev.slug)}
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
              <div className="col-span-7 space-y-2 pb-2">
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

              <div className="col-span-5 h-48 flex items-end justify-center -mb-5">
                <CharacterLayer
                  character={spotlightAsset}
                  mood="night-neon"
                  rimSide="left"
                  depth="front"
                  heightClass="h-48"
                  showHoverTag={false}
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

      {/* Mobile Bottom Floating JACK IN (n) Action Bar (visible once scrolled or queued) */}
      {(showMobileFab || selectedEvents.length > 0) && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40">
          <button
            type="button"
            onClick={() => setJackInOpen(true)}
            className="chamfer-btn w-full px-4 py-3 bg-[#FF2E88] text-[#050608] font-cyber text-sm uppercase tracking-wider min-h-[48px] flex items-center justify-between shadow-[0_0_24px_rgba(255,46,136,0.55)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>JACK IN PASS ({selectedEvents.length})</span>
            </span>
            <span className="font-mono-hud text-xs font-bold bg-[#050608] text-[#FCEE0A] px-2 py-0.5">
              OPEN QUEUE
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
