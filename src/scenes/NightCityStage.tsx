import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Map as MapIcon,
  MessageSquare,
  Radio,
  X,
  Zap,
} from 'lucide-react';
import { EVENTS, type CyberEvent } from '../data/events';
import { CHARACTER_ASSETS, type CharacterAsset } from '../data/assets';
import { ACTIVE_CHANNELS, CONTACT_EMAIL, GMAIL_COMPOSE_URL, SOCIAL_ONLY_CHANNELS } from '../data/channels';
import { SITE_CONFIG } from '../data/config';
import { isTodo } from '../data/helpers';
import { useAppState } from '../context/AppStateContext';
import { CharacterLayer } from '../components/CharacterLayer';
import { CyberStageBackdrop } from '../components/CyberStageBackdrop';
import { CyberpunkTitle } from '../components/CyberpunkTitle';
import { CruiseNightCity } from '../components/CruiseNightCity';
import { FilmBurnWipe, MagneticButton, ScrambleText } from '../utils/motionHelpers';
import { getGoogleCalendarUrl } from '../utils/icsExport';
import { audioEngine } from '../utils/audioEngine';

const CHAR_LABELS: Record<CyberEvent['guideCharacter'], string> = {
  david: 'DAVID MARTINEZ',
  lucy: 'LUCY KUSHINADA',
  rebecca: 'REBECCA',
  maine: 'MAINE',
  crew: 'EDGERUNNER CREW',
};

function getCharacterAsset(id: CyberEvent['guideCharacter']): CharacterAsset {
  return id === 'crew' ? CHARACTER_ASSETS.david : CHARACTER_ASSETS[id];
}

function getKnownFacts(ev: CyberEvent): Array<{ label: string; value: string }> {
  const candidates: Array<{ label: string; value: string }> = [
    { label: 'OPEN TO', value: ev.whoCanJoin },
    { label: 'DAY', value: ev.day },
    { label: 'TIME', value: ev.timeIst },
    { label: 'VENUE', value: ev.venueHall },
    { label: 'TEAM', value: ev.teamSize },
    { label: 'FEE', value: ev.fee },
    { label: 'PRIZES', value: ev.prizes },
  ];
  return candidates.filter((item) => item.value && !isTodo(item.value));
}

export const NightCityStage: React.FC = () => {
  const {
    stageMode,
    setStageMode,
    activeEventSlug,
    selectStageEvent,
    selectedEvents,
    openJackInWithEvent,
    soundEnabled,
    fxPaused,
    reducedMotion,
  } = useAppState();

  const [wipeActive, setWipeActive] = useState(false);
  const [guideLineIdx, setGuideLineIdx] = useState<Record<string, number>>({});
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [slidingIn, setSlidingIn] = useState(false);
  const [commsOpen, setCommsOpen] = useState(false);
  const [followOpen, setFollowOpen] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (fxPaused || reducedMotion || stageMode !== 'scene') {
      v.pause();
    } else {
      v.play().catch(() => {});
    }
  }, [fxPaused, reducedMotion, stageMode]);

  const activeIndex = Math.max(
    0,
    EVENTS.findIndex((e) => e.slug === activeEventSlug)
  );
  const activeEvent = EVENTS[activeIndex] || EVENTS[0];

  const triggerWipeAndSelect = useCallback(
    (slug: string, updateUrl = true) => {
      audioEngine.playUiBlip(soundEnabled, 740);
      if (!fxPaused && !reducedMotion) {
        setWipeActive(true);
        setSlidingIn(true);
        window.setTimeout(() => {
          selectStageEvent(slug, updateUrl);
        }, 220);
        window.setTimeout(() => setSlidingIn(false), 550);
        window.setTimeout(() => setWipeActive(false), 900);
      } else {
        selectStageEvent(slug, updateUrl);
      }
      setBriefingOpen(false);
    },
    [fxPaused, reducedMotion, selectStageEvent, soundEnabled]
  );

  const returnToMap = useCallback(() => {
    audioEngine.playUiBlip(soundEnabled, 520);
    setBriefingOpen(false);
    if (!fxPaused && !reducedMotion) {
      setWipeActive(true);
      window.setTimeout(() => setStageMode('map'), 220);
      window.setTimeout(() => setWipeActive(false), 900);
    } else {
      setStageMode('map');
    }
  }, [fxPaused, reducedMotion, setStageMode, soundEnabled]);

  const stepEvent = useCallback(
    (dir: -1 | 1) => {
      const next = (activeIndex + dir + EVENTS.length) % EVENTS.length;
      triggerWipeAndSelect(EVENTS[next].slug, true);
    },
    [activeIndex, triggerWipeAndSelect]
  );

  // Keyboard navigation 1-9 and ArrowLeft/ArrowRight when viewing SCENE
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (stageMode !== 'scene') return;

      // Only handle keys if stage is roughly in viewport
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        if (rect.bottom < 80 || rect.top > window.innerHeight - 80) return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEvent(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEvent(-1);
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (EVENTS[idx]) {
          e.preventDefault();
          triggerWipeAndSelect(EVENTS[idx].slug, true);
        }
      } else if (e.key === 'Escape' && briefingOpen) {
        setBriefingOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stageMode, briefingOpen, stepEvent, triggerWipeAndSelect]);

  const cycleCharacterLine = () => {
    audioEngine.playUiBlip(soundEnabled, 920);
    setGuideLineIdx((prev) => ({
      ...prev,
      [activeEvent.slug]: ((prev[activeEvent.slug] || 0) + 1) % activeEvent.guideLines.length,
    }));
  };

  const currentLine =
    activeEvent.guideLines[(guideLineIdx[activeEvent.slug] || 0) % activeEvent.guideLines.length];

  const knownFacts = getKnownFacts(activeEvent);
  const sparseBriefing = knownFacts.length < 3;
  const isAlreadySelected = selectedEvents.includes(activeEvent.slug);

  const stageBgStyle: React.CSSProperties =
    stageMode === 'map'
      ? { background: 'linear-gradient(180deg, #EEE702 0%, #8ea524 55%, #081B24 100%)' }
      : activeEvent.mood === 'yellow-dawn'
        ? { background: 'linear-gradient(180deg, #203314 0%, #0B1B22 50%, #050608 100%)' }
        : activeEvent.mood === 'data-tunnel'
          ? { background: 'linear-gradient(180deg, #041826 0%, #07111F 55%, #050608 100%)' }
          : { background: 'linear-gradient(180deg, #081726 0%, #0B0F18 55%, #050608 100%)' };

  return (
    <section
      id="night-city"
      ref={stageRef}
      aria-label="Interactive Night City Stage — 9 CyberKavach Events"
      style={stageMode === 'scene' ? stageBgStyle : undefined}
      className={`relative w-full border-y border-white/15 flex flex-col justify-between ${
        stageMode === 'scene'
          ? 'min-h-[720px] lg:h-[88vh] lg:max-h-[900px] overflow-hidden'
          : 'overflow-visible'
      }`}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (stageMode !== 'scene' || touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 54) {
          stepEvent(dx < 0 ? 1 : -1);
        }
      }}
    >
      {/* Film Burn / Hard Cut Transition Overlay */}
      <FilmBurnWipe active={wipeActive} />

      {/* ======================== STATE A: CRUISE NIGHT CITY 3D AVENUE ======================== */}
      {stageMode === 'map' && (
        <CruiseNightCity onEnterZone={(slug) => triggerWipeAndSelect(slug, true)} />
      )}

      {/* Scene Video Backdrop (only in SCENE mode) */}
      {stageMode === 'scene' && (
        <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <video
            ref={videoRef}
            key={`scene-${activeEvent.slug}`}
            src={
              activeEvent.order % 2 === 0
                ? './assets/city/nightcity-1.mp4'
                : './assets/city/nightcity-2.mp4'
            }
            autoPlay={!fxPaused && !reducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
            className="w-full h-full object-cover scale-[1.14] origin-top-left transition-opacity duration-500 opacity-38"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,6,8,0.68) 0%, rgba(5,6,8,0.55) 50%, rgba(5,6,8,0.92) 100%)',
            }}
          />
        </div>
      )}

      {/* Top Stage Telemetry Header (SCENE mode) */}
      {stageMode === 'scene' && (
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono-hud text-xs uppercase tracking-[0.2em] px-2.5 py-1 border bg-[#050608]/85 border-[#00F0FF]/50 text-[#00F0FF]">
              0{activeEvent.order} &bull; {activeEvent.districtName}
            </span>
          </div>

          <button
            type="button"
            onClick={returnToMap}
            className="chamfer-btn px-3.5 py-2 border border-[#FCEE0A]/60 bg-[#050608]/85 hover:bg-[#FCEE0A] hover:text-[#050608] text-[#FCEE0A] font-mono-hud text-xs uppercase tracking-wider min-h-[40px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CITY MAP</span>
          </button>
        </div>
      )}

      {/* Collapsible Left-Edge Comms Dock (Desktop) */}
      <div className="hidden lg:flex items-center absolute left-0 top-1/2 -translate-y-1/2 z-40">
        <button
          type="button"
          onClick={() => setCommsOpen((o) => !o)}
          aria-expanded={commsOpen}
          aria-label="Toggle chapter comms dock"
          className="px-2 py-4 bg-[#050608]/92 border border-l-0 border-[#00F0FF]/55 text-[#00F0FF] hover:text-[#FCEE0A] font-mono-hud text-xs uppercase tracking-widest flex flex-col items-center gap-2 cursor-pointer shadow-lg"
          style={{ writingMode: 'vertical-rl' }}
        >
          <Radio className="w-3.5 h-3.5 rotate-90" aria-hidden="true" />
          <span>COMMS</span>
        </button>

        {commsOpen && (
          <div className="panel-hud border-l-0 p-3 w-60 space-y-1.5 shadow-2xl">
            <div className="font-mono-hud text-xs text-[#FCEE0A] uppercase tracking-wider pb-1 border-b border-white/15">
              JOIN THE NETWORK
            </div>
            {SOCIAL_ONLY_CHANNELS.map((ch) => (
              <a
                key={ch.id}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${ch.name} — ${ch.description}`}
                className="flex items-center justify-between px-2.5 py-1.5 bg-[#050608]/85 hover:bg-white/10 border border-white/10 text-xs transition-colors"
              >
                <span className="font-semibold text-white" style={{ color: ch.accentHex }}>
                  {ch.shortName}
                </span>
                <span className="font-mono-hud text-xs text-[#A6B4C4] truncate max-w-[115px]">
                  {ch.description}
                </span>
              </a>
            ))}
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Compose email to ${CONTACT_EMAIL} in Gmail`}
              className="flex items-center justify-between px-2.5 py-1.5 bg-[#050608]/85 hover:bg-white/10 border border-[#FCEE0A]/35 text-xs transition-colors"
            >
              <span className="font-semibold text-[#FCEE0A]">Email</span>
              <span className="font-mono-hud text-xs text-[#A6B4C4] truncate">{CONTACT_EMAIL}</span>
            </a>
          </div>
        )}
      </div>

      {/* ======================== STATE B: SINGLE EVENT SCENE ======================== */}
      {stageMode === 'scene' && (
        <div className="relative z-10 flex-1 flex flex-col justify-between max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:pl-14 pb-4">
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-2">
            {/* Left 45% (5 cols): Outlined Number + Cyberpunk Title + Fact Pills / Stamp + Actions */}
            <div className="lg:col-span-6 xl:col-span-5 space-y-4 z-20">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="font-display text-5xl sm:text-6xl leading-none select-none"
                  style={{
                    color: 'transparent',
                    WebkitTextStroke: `2px ${activeEvent.accentHex}`,
                  }}
                >
                  0{activeEvent.order}
                </span>
                <div>
                  <div className="font-mono-hud text-xs uppercase tracking-[0.2em] text-[#00F0FF]">
                    {activeEvent.districtName}
                  </div>
                  {activeEvent.isFlagship && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-[#FF2E88] text-[#050608] font-mono-hud text-xs font-bold uppercase tracking-wider">
                      FLAGSHIP EVENT
                    </span>
                  )}
                </div>
              </div>

              {/* Cyberpunk 2077 Razor-Slashed Event Title */}
              <CyberpunkTitle
                key={activeEvent.slug}
                text={activeEvent.title}
                subText=""
                katakana=""
                editionBadge=""
                variant="dark"
                showDrips={activeEvent.order === 6}
                sizeClass="text-[clamp(34px,5vw,66px)]"
              />

              <p className="text-base sm:text-lg text-[#EEF2F6] leading-relaxed max-w-xl">
                {activeEvent.pitch}
              </p>

              {/* Up to 3 Known Fact Pills */}
              {knownFacts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {knownFacts.slice(0, 3).map((fact) => (
                    <div
                      key={fact.label}
                      className="panel-hud px-3 py-1.5 font-mono-hud text-xs text-white flex items-center gap-2"
                    >
                      <span className="text-[#00F0FF]">{fact.label}:</span>
                      <span className="font-bold">{fact.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Missing Data Rule (§8): Single bold stamp when < 3 fields known + Follow chooser */}
              {sparseBriefing && (
                <div className="relative flex flex-wrap items-center gap-3 pt-1">
                  <span
                    className="inline-block px-3.5 py-1.5 bg-[#FCEE0A] text-[#050608] font-cyber text-sm uppercase tracking-wider shadow-[3px_3px_0_#FF2E88]"
                    style={{ transform: 'rotate(-2deg)' }}
                  >
                    BRIEFING INCOMING
                  </span>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setFollowOpen((f) => !f)}
                      aria-expanded={followOpen}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/25 bg-[#0B0F14] hover:border-[#25D366] text-xs font-mono-hud uppercase tracking-wider text-[#EEF2F6] min-h-[40px] cursor-pointer transition-colors"
                    >
                      <span>Follow for updates</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#25D366]" aria-hidden="true" />
                    </button>

                    {followOpen && (
                      <div className="absolute left-0 top-full mt-2 w-64 panel-plate border border-[#00F0FF]/50 p-2.5 z-50 space-y-1 shadow-2xl">
                        <div className="font-mono-hud text-xs text-[#00F0FF] uppercase pb-1 border-b border-white/10">
                          CHOOSE CHANNEL
                        </div>
                        {ACTIVE_CHANNELS.map((ch) => (
                          <a
                            key={ch.id}
                            href={ch.isEmail ? GMAIL_COMPOSE_URL : ch.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${ch.name} — ${ch.description}`}
                            onClick={() => setFollowOpen(false)}
                            className="flex items-center justify-between px-2.5 py-1.5 hover:bg-white/10 text-xs transition-colors"
                          >
                            <span className="font-semibold" style={{ color: ch.accentHex }}>
                              {ch.name}
                            </span>
                            <span className="font-mono-hud text-xs text-[#A6B4C4]">
                              {ch.description}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Structured Left-Side Telemetry Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 max-w-xl">
                <div className="panel-hud px-3 py-2">
                  <div className="font-mono-hud text-xs text-[#00F0FF]">SECTOR</div>
                  <div className="font-semibold text-sm text-white truncate">
                    {activeEvent.districtName}
                  </div>
                </div>
                <div className="panel-hud px-3 py-2">
                  <div className="font-mono-hud text-xs text-[#00F0FF]">GUIDE</div>
                  <div className="font-semibold text-sm text-white truncate">
                    {CHAR_LABELS[activeEvent.guideCharacter]}
                  </div>
                </div>
                <div className="panel-hud px-3 py-2 col-span-2 sm:col-span-1">
                  <div className="font-mono-hud text-xs text-[#00F0FF]">OPEN TO</div>
                  <div className="font-semibold text-sm text-white truncate">
                    {activeEvent.whoCanJoin}
                  </div>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <MagneticButton
                  type="button"
                  cursorLabel="JACK IN"
                  onClick={() => openJackInWithEvent(activeEvent.slug)}
                  className="chamfer-btn px-5 py-2.5 bg-[#FF2E88] hover:bg-[#ff4697] text-[#050608] font-cyber text-sm uppercase tracking-wider min-h-[44px] inline-flex items-center gap-2 shadow-[0_0_20px_rgba(255,46,136,0.45)] cursor-pointer"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>{isAlreadySelected ? 'IN QUEUE · OPEN' : 'JACK IN'}</span>
                </MagneticButton>

                <a
                  href={getGoogleCalendarUrl(activeEvent)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="OPEN"
                  className="chamfer-btn px-4 py-2.5 border border-[#00F0FF]/50 bg-[#0B0F14] hover:bg-[#00F0FF]/15 text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                  <span>ADD TO CALENDAR</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => setBriefingOpen(true)}
                  className="chamfer-btn px-4 py-2.5 border border-white/25 bg-[#0B0F14] hover:border-[#FCEE0A] text-white font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4 text-[#FCEE0A]" aria-hidden="true" />
                  <span>BRIEFING</span>
                </button>
              </div>
            </div>

            {/* Right 55% (7 cols): Animated Holographic Stage HUD + Large Guide Character */}
            <div className="lg:col-span-6 xl:col-span-7 relative h-[360px] sm:h-[440px] lg:h-[560px] flex items-end justify-center">
              {/* Animated Orbital Reticle, 3D Grid Floor & Spectrum Bars filling right space */}
              <CyberStageBackdrop
                accentHex={activeEvent.accentHex}
                districtTag={activeEvent.districtName}
              />

              {/* Atmospheric Glow Behind Character (<=15% opacity) */}
              <div
                aria-hidden="true"
                className="absolute inset-x-10 bottom-6 h-56 rounded-full blur-3xl opacity-15 pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${activeEvent.accentHex} 0%, transparent 72%)`,
                }}
              />

              {/* Interactive Guide Cutout */}
              <div
                className={`relative h-[88%] w-full flex items-end justify-center transition-transform duration-300 ${
                  slidingIn && !fxPaused && !reducedMotion
                    ? 'translate-x-4'
                    : 'translate-x-0'
                }`}
              >
                <CharacterLayer
                  character={getCharacterAsset(activeEvent.guideCharacter)}
                  mood={activeEvent.mood}
                  rimSide="left"
                  depth="front"
                  heightClass="h-[330px] sm:h-[410px] lg:h-[510px]"
                  onSelect={cycleCharacterLine}
                  showHoverTag={false}
                />
              </div>

              {/* Fog bottom gradient hiding torso crop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050608] via-[#050608]/85 to-transparent z-10"
              />

              {/* Interactive Character Speech Bubble */}
              <button
                type="button"
                onClick={cycleCharacterLine}
                data-cursor-label="TALK"
                className="panel-plate absolute bottom-6 left-2 right-2 sm:left-6 sm:right-auto sm:max-w-md z-20 p-3.5 text-left border-l-4 border-[#FCEE0A] hover:border-[#00F0FF] transition-colors cursor-pointer shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono-hud text-xs font-bold text-[#FCEE0A] uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                    <ScrambleText text={CHAR_LABELS[activeEvent.guideCharacter]} trigger={activeEvent.slug} />
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#EEF2F6] leading-snug">
                  &ldquo;{currentLine}&rdquo;
                </p>
              </button>
            </div>
          </div>

          {/* Bottom 9-Token Event Switcher Rail: number + head on all, full name on active */}
          <div className="relative z-20 border-t border-white/15 bg-[#050608]/90 backdrop-blur-md px-3 py-2.5 flex items-center justify-between gap-2 overflow-hidden">
            <button
              type="button"
              onClick={() => stepEvent(-1)}
              aria-label="Previous event"
              className="p-2 border border-white/20 bg-[#0B0F14] text-white hover:border-[#00F0FF] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0">
              {EVENTS.map((ev) => {
                const isActive = ev.slug === activeEvent.slug;
                const charAsset = getCharacterAsset(ev.guideCharacter);
                return (
                  <button
                    key={ev.slug}
                    type="button"
                    title={ev.title}
                    aria-label={`0${ev.order} ${ev.title}`}
                    onClick={() => triggerWipeAndSelect(ev.slug, true)}
                    className={`px-2.5 py-1.5 font-mono-hud text-xs uppercase tracking-wider border shrink-0 min-h-[40px] inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#FCEE0A] text-[#050608] border-[#FCEE0A] font-bold'
                        : 'bg-[#0B0F14] text-[#A6B4C4] border-white/15 hover:text-white hover:border-[#00F0FF]/60'
                    }`}
                  >
                    <span>0{ev.order}</span>
                    <img
                      src={charAsset.mobileWebp}
                      alt=""
                      width={20}
                      height={20}
                      style={{ imageRendering: 'auto' }}
                      className="w-5 h-5 rounded-full object-cover object-top border border-black/30 bg-[#050608]"
                    />
                    {isActive && <span className="whitespace-nowrap">{ev.title}</span>}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepEvent(1)}
              aria-label="Next event"
              className="p-2 border border-white/20 bg-[#0B0F14] text-white hover:border-[#00F0FF] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================== BRIEFING SLIDE-OVER DRAWER ======================== */}
      {briefingOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeEvent.title} Briefing`}
          className="fixed inset-0 z-[70] flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setBriefingOpen(false)}
        >
          <div
            className="w-full max-w-lg h-full bg-[#050608] border-l border-[#00F0FF]/40 p-6 overflow-y-auto flex flex-col justify-between gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/15 pb-4">
                <div>
                  <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-widest">
                    BRIEFING &bull; 0{activeEvent.order}
                  </div>
                  <h2 className="font-display text-3xl text-[#FCEE0A] uppercase mt-1">
                    {activeEvent.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setBriefingOpen(false)}
                  aria-label="Close briefing"
                  className="p-2 border border-white/20 bg-[#0B0F14] text-white hover:border-[#FF2E88] min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-base text-[#EEF2F6] leading-relaxed">{activeEvent.pitch}</p>

              {/* Show all known fields cleanly without placeholder garbage */}
              <div className="space-y-3">
                {[
                  { label: 'District', val: activeEvent.districtName },
                  { label: 'Eligibility', val: activeEvent.whoCanJoin },
                  { label: 'Day', val: activeEvent.day },
                  { label: 'Time (IST)', val: activeEvent.timeIst },
                  { label: 'Venue Hall', val: activeEvent.venueHall },
                  { label: 'Team Size', val: activeEvent.teamSize },
                  { label: 'Entry Fee', val: activeEvent.fee },
                  { label: 'Prizes', val: activeEvent.prizes },
                  { label: 'Rules', val: activeEvent.rules },
                  { label: 'Coordinator', val: activeEvent.coordinator },
                ]
                  .filter((row) => row.val && !isTodo(row.val))
                  .map((row) => (
                    <div key={row.label} className="panel-hud p-3 flex justify-between gap-4">
                      <span className="font-mono-hud text-xs text-[#00F0FF] uppercase">
                        {row.label}
                      </span>
                      <span className="text-sm text-white font-medium text-right">{row.val}</span>
                    </div>
                  ))}
              </div>

              {sparseBriefing && (
                <div className="panel-plate p-4 border-l-4 border-[#FCEE0A] space-y-2">
                  <div className="font-cyber text-sm text-[#FCEE0A] uppercase">
                    BRIEFING INCOMING
                  </div>
                  <p className="text-sm text-[#A6B4C4]">
                    Full timings, room allocations, and rulebooks are being finalized by{' '}
                    {SITE_CONFIG.organiser}. Check {SITE_CONFIG.datesDisplay} registration updates.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/15 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setBriefingOpen(false);
                  openJackInWithEvent(activeEvent.slug);
                }}
                className="chamfer-btn flex-1 px-4 py-3 bg-[#FF2E88] text-[#050608] font-cyber text-sm uppercase tracking-wider min-h-[44px] cursor-pointer"
              >
                JACK IN NOW
              </button>
              <a
                href={SITE_CONFIG.mainRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="chamfer-btn px-4 py-3 border border-[#00F0FF]/50 bg-[#0B0F14] text-[#00F0FF] font-mono-hud text-xs uppercase tracking-wider min-h-[44px] inline-flex items-center gap-1.5"
              >
                <span>REGISTER</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
