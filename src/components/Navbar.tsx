import React, { useState } from 'react';
import {
  Menu,
  X,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/config';
import { SOCIAL_ONLY_CHANNELS } from '../data/channels';
import { useAppState } from '../context/AppStateContext';
import { GlyphMark } from './GlyphMark';
import { ChannelIcon } from './ChannelIcon';
import { ScrambleText } from '../utils/motionHelpers';
import { sfx } from '../utils/sfx.js';

const NAV_ITEMS = [
  { label: 'Opener', target: 'opener' },
  { label: 'Briefing', target: 'briefing' },
  { label: 'Night City', target: 'night-city' },
  { label: 'Schedule', target: 'timeline' },
  { label: 'Crew & Sponsors', target: 'crew' },
];

export const Navbar: React.FC = () => {
  const {
    fxPaused,
    toggleFxPaused,
    soundEnabled,
    toggleSound,
    replayIntro,
    scrollToSection,
    setTerminalOpen,
  } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrambleKey, setScrambleKey] = useState<Record<string, number>>({});

  const bumpScramble = (target: string) => {
    setScrambleKey((prev) => ({ ...prev, [target]: (prev[target] || 0) + 1 }));
  };

  const handleNavClick = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMobileOpen(false);
    scrollToSection(target);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/15 bg-[#050608]/90 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand: Single SVG wordmark lockup with OWASP PCCOE baseline-aligned */}
        <a
          href="#opener"
          onClick={(e) => handleNavClick(e, 'opener')}
          className="flex items-center gap-2 shrink-0 group min-h-[44px] whitespace-nowrap"
          aria-label="CyberKavach 2026 Home"
        >
          <GlyphMark
            className="h-8 w-4 text-[#0CFF0E] shrink-0"
            title="CyberKavach glyph"
          />
          <div className="flex items-baseline gap-2 leading-none">
            <img
              src="./assets/logo/cyberkavach-brush-wordmark.webp"
              alt="CYBERKAVACH"
              width={1123}
              height={120}
              draggable={false}
              className="h-3.5 sm:h-[18px] w-auto max-w-[140px] sm:max-w-none shrink-0 select-none block"
            />
            <span className="hidden sm:inline font-mono-hud text-[11px] tracking-[0.14em] text-[#A6B4C4]/75">
              OWASP PCCOE
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.target}
              href={`#${item.target}`}
              onClick={(e) => handleNavClick(e, item.target)}
              onMouseEnter={() => bumpScramble(item.target)}
              data-cursor-label="JUMP"
              className="px-3 py-2 text-sm font-semibold uppercase tracking-wider text-[#A6B4C4] border-b-2 border-transparent hover:text-white hover:border-[#00F0FF] transition-colors min-h-[44px] flex items-center"
            >
              <ScrambleText text={item.label} trigger={scrambleKey[item.target] || 0} />
            </a>
          ))}
        </nav>

        {/* Right utility & persistent Register / Terminal CTA (compact, no wrap) */}
        <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                sfx.playCommsMsg();
                setTerminalOpen(true);
              }}
              data-cursor-label="SHELL"
              className="px-2.5 py-2 text-xs font-mono-hud uppercase tracking-wider border border-[#00F0FF]/40 bg-[#0B0F14] text-[#00F0FF] hover:bg-[#00F0FF]/10 transition-colors min-h-[44px] flex items-center gap-1.5"
              title="Open Jack-In command terminal (Ctrl+K or `)"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ctrl+K</span>
            </button>

            <button
              type="button"
              onClick={toggleFxPaused}
              className={`px-2.5 py-2 text-xs font-mono-hud uppercase tracking-wider border transition-colors min-h-[44px] flex items-center gap-1.5 ${
                fxPaused
                  ? 'border-[#FCEE0A] bg-[#FCEE0A]/15 text-[#FCEE0A]'
                  : 'border-white/20 bg-[#0B0F14] text-[#A6B4C4] hover:text-white hover:border-white/40'
              }`}
              aria-pressed={fxPaused}
              title="Toggle glitch, particles, and WebGL parallax"
            >
              {fxPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{fxPaused ? 'Resume FX' : 'Pause FX'}</span>
            </button>

            <button
              type="button"
              onClick={replayIntro}
              className="px-2.5 py-2 text-xs font-mono-hud uppercase tracking-wider border border-white/20 bg-[#0B0F14] text-[#A6B4C4] hover:text-[#00F0FF] hover:border-[#00F0FF]/50 transition-colors min-h-[44px] flex items-center gap-1.5"
              title="Replay splash intro"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Intro</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className={`px-2.5 py-2 text-xs font-mono-hud uppercase tracking-wider border transition-colors min-h-[44px] flex items-center gap-1.5 ${
                soundEnabled
                  ? 'border-[#22FF2E]/60 bg-[#22FF2E]/10 text-[#22FF2E]'
                  : 'border-white/20 bg-[#0B0F14] text-[#A6B4C4] hover:text-white hover:border-white/40'
              }`}
              aria-pressed={soundEnabled}
              title="Toggle ambient audio and UI blips"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden 2xl:inline">{soundEnabled ? 'Sound ON' : 'Sound OFF'}</span>
            </button>
          </div>

          {/* Persistent Magenta Direct Register CTA */}
          <a
            href={SITE_CONFIG.mainRegistrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor-label="REGISTER"
            className="cyber-btn cyber-btn-magenta cyber-btn-compact font-display uppercase tracking-wider shrink-0"
          >
            <span>Register</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2.5 border border-white/20 bg-[#0B0F14] text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-white/15 bg-[#050608]/95 px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.target}
                href={`#${item.target}`}
                onClick={(e) => handleNavClick(e, item.target)}
                className="px-3 py-3 border border-white/15 bg-[#0B0F14] text-sm font-semibold uppercase tracking-wider text-white hover:border-[#00F0FF] hover:text-[#00F0FF] min-h-[44px] flex items-center"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                sfx.playCommsMsg();
                setTerminalOpen(true);
              }}
              className="px-2 py-2.5 text-xs font-mono-hud uppercase border border-[#00F0FF]/40 bg-[#0B0F14] text-[#00F0FF] min-h-[44px] flex items-center justify-center gap-1"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Shell</span>
            </button>
            <button
              type="button"
              onClick={toggleFxPaused}
              className="px-2 py-2.5 text-xs font-mono-hud uppercase border border-white/20 bg-[#0B0F14] text-[#FCEE0A] min-h-[44px] flex items-center justify-center gap-1"
            >
              {fxPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{fxPaused ? 'FX' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                replayIntro();
              }}
              className="px-2 py-2.5 text-xs font-mono-hud uppercase border border-white/20 bg-[#0B0F14] text-[#00F0FF] min-h-[44px] flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Intro</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="px-2 py-2.5 text-xs font-mono-hud uppercase border border-white/20 bg-[#0B0F14] text-[#22FF2E] min-h-[44px] flex items-center justify-center gap-1"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Mute' : 'Sound'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="font-mono-hud text-xs text-[#00F0FF] uppercase tracking-wider">
              JOIN THE NETWORK
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SOCIAL_ONLY_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${ch.name} — ${ch.description}`}
                  className="px-2.5 py-1.5 border border-white/15 bg-[#0B0F14] hover:brightness-125 hover:-translate-y-0.5 font-mono-hud text-xs min-h-[38px] inline-flex items-center gap-2.5 transition-all"
                  style={{ color: ch.accentHex }}
                >
                  <ChannelIcon id={ch.id} className="w-4 h-4 shrink-0" />
                  <span>{ch.shortName}</span>
                  <ExternalLink className="w-3 h-3 text-[#A6B4C4]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
