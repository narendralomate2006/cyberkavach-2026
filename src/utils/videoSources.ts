import { SITE_CONFIG } from '../data/config';

export interface VideoAssetSources {
  key: string;
  webm: string;
  mp4: string;
  poster: string;
  isFallback: boolean;
}

const KNOWN_VIDEOS: Record<string, { base: string; fallbackBase: string }> = {
  splash: {
    base: './assets/video/splash',
    fallbackBase: './assets/video/fallback-procedural/splash-a-night-neon-avenue',
  },
  'gemini/gemini-a-night-neon-avenue': {
    base: './assets/video/gemini/gemini-a-night-neon-avenue',
    fallbackBase: './assets/video/fallback-procedural/splash-a-night-neon-avenue',
  },
  'gemini/gemini-b-yellow-dawn-skyline': {
    base: './assets/video/gemini/gemini-b-yellow-dawn-skyline',
    fallbackBase: './assets/video/fallback-procedural/splash-b-yellow-dawn-skyline',
  },
  'gemini/gemini-c-data-tunnel': {
    base: './assets/video/gemini/gemini-c-data-tunnel',
    fallbackBase: './assets/video/fallback-procedural/splash-c-data-tunnel',
  },
  'fallback-procedural/splash-a-night-neon-avenue': {
    base: './assets/video/fallback-procedural/splash-a-night-neon-avenue',
    fallbackBase: './assets/video/fallback-procedural/splash-a-night-neon-avenue',
  },
  'fallback-procedural/splash-b-yellow-dawn-skyline': {
    base: './assets/video/fallback-procedural/splash-b-yellow-dawn-skyline',
    fallbackBase: './assets/video/fallback-procedural/splash-b-yellow-dawn-skyline',
  },
  'fallback-procedural/splash-c-data-tunnel': {
    base: './assets/video/fallback-procedural/splash-c-data-tunnel',
    fallbackBase: './assets/video/fallback-procedural/splash-c-data-tunnel',
  },
};

export interface NetworkConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function isSlowOrSaveDataConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkConnectionLike }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g' || conn.effectiveType === '3g';
}

export function resolveVideoSources(requestedKey?: string, forceFallback = false): VideoAssetSources {
  const key = requestedKey && KNOWN_VIDEOS[requestedKey] ? requestedKey : SITE_CONFIG.splashVideo;
  const entry = KNOWN_VIDEOS[key] || KNOWN_VIDEOS.splash;
  const useFallback = forceFallback || isSlowOrSaveDataConnection();
  const base = useFallback ? entry.fallbackBase : entry.base;

  return {
    key,
    webm: `${base}.webm`,
    mp4: `${base}.mp4`,
    poster: `${base}-poster.jpg`,
    isFallback: useFallback || key.startsWith('fallback-procedural/'),
  };
}
