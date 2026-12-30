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
  width: number;
  height: number;
}

export const CHARACTER_ASSETS: Record<Exclude<CharacterId, 'crew'>, CharacterAsset> = {
  david: {
    id: 'david',
    displayName: 'David Martinez',
    handle: 'SANDEVISTAN_01',
    role: 'Edge Runner • Campus & School Lead',
    eventSlug: 'college-session',
    desktopWebp: './assets/characters/sharp/david-sharp-1600.webp',
    mobileWebp: './assets/characters/sharp/david-sharp-600.webp',
    masterPng: './assets/characters/sharp/david-sharp-master.png',
    accentHex: '#FCEE0A',
    aspectRatio: 941 / 1600,
    width: 941,
    height: 1600,
  },
  lucy: {
    id: 'lucy',
    displayName: 'Lucy Kushinada',
    handle: 'NETRUNNER_NULL',
    role: 'Deep-Dive Netrunner • QuestCon CTF & Linux',
    eventSlug: 'questcon-ctf',
    desktopWebp: './assets/characters/sharp/lucy-sharp-1600.webp',
    mobileWebp: './assets/characters/sharp/lucy-sharp-600.webp',
    masterPng: './assets/characters/sharp/lucy-sharp-master.png',
    accentHex: '#00F0FF',
    aspectRatio: 782 / 1600,
    width: 782,
    height: 1600,
  },
  rebecca: {
    id: 'rebecca',
    displayName: 'Rebecca',
    handle: 'TRIGGER_LOCK',
    role: 'Breach Specialist • Escape Room & Got Talent',
    eventSlug: 'escape-room',
    desktopWebp: './assets/characters/sharp/rebecca-sharp-1600.webp',
    mobileWebp: './assets/characters/sharp/rebecca-sharp-600.webp',
    masterPng: './assets/characters/sharp/rebecca-sharp-master.png',
    accentHex: '#FF2E88',
    aspectRatio: 847 / 1600,
    width: 847,
    height: 1600,
  },
  maine: {
    id: 'maine',
    displayName: 'Maine',
    handle: 'SIGNAL_BOSS',
    role: 'Crew Captain • Inauguration & Speaker Tower',
    eventSlug: 'speaker-session',
    desktopWebp: './assets/characters/sharp/maine-sharp-1600.webp',
    mobileWebp: './assets/characters/sharp/maine-sharp-600.webp',
    masterPng: './assets/characters/sharp/maine-sharp-master.png',
    accentHex: '#F29A2E',
    aspectRatio: 922 / 1600,
    width: 922,
    height: 1600,
  },
};

export const OWASP_LOGO_ASSETS = {
  white: './assets/logo/owasp-pccoe-logo.png',
  blue: './assets/logo/owasp-logo-blue.svg',
};

export const GLYPH_ASSETS = {
  svg: './assets/logo/owasp-pccoe-logo.png',
  pngTransparent: './assets/logo/owasp-pccoe-logo.png',
  pngOriginal: './assets/logo/owasp-pccoe-logo.png',
  sampledHex: '#FFFFFF',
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
