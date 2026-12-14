import type { CharacterId } from './events';

export interface CharacterAsset {
  id: Exclude<CharacterId, 'crew'>;
  displayName: string;
  handle: string;
  role: string;
  eventSlug: string;
  desktopWebp: string;
  mobileWebp: string;
  masterPng: string;
  accentHex: string;
  aspectRatio: number; // width / height approximate
}

export const CHARACTER_ASSETS: Record<Exclude<CharacterId, 'crew'>, CharacterAsset> = {
  david: {
    id: 'david',
    displayName: 'David Martinez',
    handle: 'SANDEVISTAN_01',
    role: 'Edge Runner • Campus & School Lead',
    eventSlug: 'college-session',
    desktopWebp: './assets/characters/processed/david-1600.webp',
    mobileWebp: './assets/characters/processed/david-600.webp',
    masterPng: './assets/characters/processed/david-master.png',
    accentHex: '#FCEE0A',
    aspectRatio: 0.68,
  },
  lucy: {
    id: 'lucy',
    displayName: 'Lucy Kushinada',
    handle: 'NETRUNNER_NULL',
    role: 'Deep-Dive Netrunner • QuestCon CTF & Linux',
    eventSlug: 'questcon-ctf',
    desktopWebp: './assets/characters/processed/lucy-1600.webp',
    mobileWebp: './assets/characters/processed/lucy-600.webp',
    masterPng: './assets/characters/processed/lucy-master.png',
    accentHex: '#00F0FF',
    aspectRatio: 0.68,
  },
  rebecca: {
    id: 'rebecca',
    displayName: 'Rebecca',
    handle: 'TRIGGER_LOCK',
    role: 'Breach Specialist • Escape Room & Got Talent',
    eventSlug: 'escape-room',
    desktopWebp: './assets/characters/processed/rebecca-1600.webp',
    mobileWebp: './assets/characters/processed/rebecca-600.webp',
    masterPng: './assets/characters/processed/rebecca-master.png',
    accentHex: '#FF2E88',
    aspectRatio: 0.68,
  },
  maine: {
    id: 'maine',
    displayName: 'Maine',
    handle: 'SIGNAL_BOSS',
    role: 'Crew Captain • Inauguration & Speaker Tower',
    eventSlug: 'speaker-session',
    desktopWebp: './assets/characters/processed/maine-1600.webp',
    mobileWebp: './assets/characters/processed/maine-600.webp',
    masterPng: './assets/characters/processed/maine-master.png',
    accentHex: '#F29A2E',
    aspectRatio: 0.68,
  },
};

export const GLYPH_ASSETS = {
  svg: './assets/logo/glyph.svg',
  pngTransparent: './assets/logo/glyph-green-transparent.png',
  pngOriginal: './assets/logo/glyph-green-original.png',
  sampledHex: '#0CFF0E',
};

export const BACKDROP_LAYERS = {
  yellowDawn: {
    sky: './assets/bg/hero-layer-sky.webp',
    far: './assets/bg/hero-layer-far.webp',
    mid: './assets/bg/hero-layer-mid.webp',
    street: './assets/bg/hero-layer-street.webp',
  },
  nightNeon: {
    sky: './assets/bg/night-layer-sky.webp',
    far: './assets/bg/hero-layer-far.webp',
    mid: './assets/bg/night-layer-mid.webp',
    street: './assets/bg/hero-layer-street.webp',
  },
};
