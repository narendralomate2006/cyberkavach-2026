import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SITE_CONFIG } from '../data/config';
import { EVENTS } from '../data/events';
import { sfx } from '../utils/sfx.js';

export type SplashPhase = 'sound-gate' | 'cinematic' | 'done';
export type StageMode = 'map' | 'scene';

interface AppStateContextValue {
  fxPaused: boolean;
  toggleFxPaused: () => void;
  soundEnabled: boolean;
  setSoundChoice: (enabled: boolean) => void;
  toggleSound: () => void;
  reducedMotion: boolean;
  splashPhase: SplashPhase;
  setSplashPhase: (phase: SplashPhase) => void;
  replayIntro: () => void;
  videoParam: string;
  // Night City Stage & Selection (scrolling never mutates URL hash!)
  stageMode: StageMode;
  setStageMode: (mode: StageMode) => void;
  activeEventSlug: string;
  selectStageEvent: (slug: string, updateUrl?: boolean, enterScene?: boolean) => void;
  // Jack-In Registration Drawer & Selected Events
  selectedEvents: string[];
  toggleSelectedEvent: (slug: string) => void;
  jackInOpen: boolean;
  setJackInOpen: (open: boolean) => void;
  openJackInWithEvent: (slug?: string) => void;
  // Command Palette Terminal
  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  // Scroll helper without mutating URL hash
  scrollToSection: (sectionId: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const FX_STORAGE_KEY = 'ck26_fx_paused';
const SOUND_STORAGE_KEY = 'ck26_sound_enabled';
const SPLASH_DONE_KEY = 'ck26_splash_done';
const SELECTED_EVENTS_KEY = 'ck26_selected_events';

function parseInitialEventHash(): string | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash;
  if (h.startsWith('#/events/')) {
    const slug = h.slice('#/events/'.length).trim();
    if (EVENTS.some((e) => e.slug === slug)) return slug;
  }
  return null;
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSlug = parseInitialEventHash();

  const [fxPaused, setFxPaused] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(FX_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved !== null) return saved === 'true';
      return sessionStorage.getItem(SOUND_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [splashPhase, setSplashPhaseState] = useState<SplashPhase>(() => {
    try {
      if (sessionStorage.getItem(SPLASH_DONE_KEY) === 'true') {
        return 'done';
      }
    } catch {
      // ignore
    }
    return 'sound-gate';
  });

  const [stageMode, setStageMode] = useState<StageMode>(initialSlug ? 'scene' : 'map');
  const [activeEventSlug, setActiveEventSlug] = useState<string>(initialSlug ?? 'questcon-ctf');

  const [selectedEvents, setSelectedEvents] = useState<string[]>(() => {
    try {
      const raw = sessionStorage.getItem(SELECTED_EVENTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [jackInOpen, setJackInOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const videoParam = React.useMemo(() => {
    if (typeof window === 'undefined') return SITE_CONFIG.splashVideo;
    const params = new URLSearchParams(window.location.search);
    return params.get('video') || SITE_CONFIG.splashVideo;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-fx-paused', fxPaused ? 'true' : 'false');
    try {
      sessionStorage.setItem(FX_STORAGE_KEY, String(fxPaused));
    } catch {
      // ignore
    }
  }, [fxPaused]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SELECTED_EVENTS_KEY, JSON.stringify(selectedEvents));
    } catch {
      // ignore
    }
  }, [selectedEvents]);

  // If page loaded directly on #/events/<slug> (or hash changes to one), scroll to Night City stage and open event
  useEffect(() => {
    const scrollToStage = (instant: boolean) => {
      const el = document.getElementById('night-city');
      if (!el) return;
      el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    };
    const syncFromHash = () => {
      const slug = parseInitialEventHash();
      if (slug) {
        setActiveEventSlug(slug);
        setStageMode('scene');
        window.setTimeout(() => scrollToStage(true), 120);
      }
    };
    if (initialSlug) {
      window.setTimeout(() => scrollToStage(true), 120);
      window.setTimeout(() => scrollToStage(true), 420);
    }
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [initialSlug]);

  useEffect(() => {
    sfx.setMuted(!soundEnabled);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const toggleFxPaused = useCallback(() => setFxPaused((p) => !p), []);

  const setSoundChoice = useCallback((enabled: boolean) => {
    setSoundEnabled(enabled);
    sfx.setMuted(!enabled);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
      sessionStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      sfx.setMuted(!next);
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
        sessionStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setSplashPhase = useCallback((phase: SplashPhase) => {
    setSplashPhaseState(phase);
    if (phase === 'done') {
      try {
        sessionStorage.setItem(SPLASH_DONE_KEY, 'true');
      } catch {
        // ignore
      }
    }
  }, []);

  const replayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(SPLASH_DONE_KEY);
    } catch {
      // ignore
    }
    setSplashPhaseState('sound-gate');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const lenis = (
        window as unknown as {
          __ckLenis?: { scrollTo: (t: HTMLElement | number, opts?: { offset?: number }) => void };
        }
      ).__ckLenis;
      if (lenis) {
        lenis.scrollTo(el, { offset: -64 });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, []);

  // Explicit stage selection: sets #/events/<slug> via replaceState (no history spam; scrolling never touches URL)
  const selectStageEvent = useCallback((slug: string, updateUrl = true, enterScene = true) => {
    setActiveEventSlug(slug);
    if (enterScene) {
      setStageMode('scene');
    }
    if (updateUrl && typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/events/${slug}`);
    }
  }, []);

  const toggleSelectedEvent = useCallback((slug: string) => {
    setSelectedEvents((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }, []);

  const openJackInWithEvent = useCallback((slug?: string) => {
    if (slug) {
      setSelectedEvents((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
    }
    sfx.playCommsMsg();
    setJackInOpen(true);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        fxPaused,
        toggleFxPaused,
        soundEnabled,
        setSoundChoice,
        toggleSound,
        reducedMotion,
        splashPhase,
        setSplashPhase,
        replayIntro,
        videoParam,
        stageMode,
        setStageMode,
        activeEventSlug,
        selectStageEvent,
        selectedEvents,
        toggleSelectedEvent,
        jackInOpen,
        setJackInOpen,
        openJackInWithEvent,
        terminalOpen,
        setTerminalOpen,
        scrollToSection,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
