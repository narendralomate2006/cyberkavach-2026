export interface SfxManager {
  preload(): void;
  setMuted(muted: boolean): void;
  isMuted(): boolean;
  startBgLoop(): void;
  pauseBgLoop(): void;
  playJackIn(): void;
  playBeaconHover(): void;
  playUiSwitch(): void;
  playCommsMsg(): void;
  playBtnClick(): void;
  resetIntroAudio(): void;
  syncIntroAudio(videoTimeSecs?: number): void;
  stopIntroAudio(resetFlag?: boolean): void;
  cleanup(): void;
}

export const sfx: SfxManager;
