const SFX_CONFIG = {
  jackIn: { src: './assets/sfx/jack-in.mp3', volume: 0.5, loop: false },
  bgLoop: { src: './assets/sfx/bg-loop.mp3', volume: 0.15, loop: true },
  beaconHover: { src: './assets/sfx/beacon-hover.mp3', volume: 0.2, loop: false },
  uiSwitch: { src: './assets/sfx/ui-switch.mp3', volume: 0.3, loop: false },
  commsMsg: { src: './assets/sfx/comms-msg.mp3', volume: 0.3, loop: false },
  btnClick: { src: './assets/sfx/btn-click.mp3', volume: 0.35, loop: false },
  laptopOpen: { src: './assets/sfx/laptop-open.mp3', volume: 0.48, loop: false },
  typing: { src: './assets/sfx/typing.mp3', volume: 0.32, loop: false },
};

const SHORT_SFX_KEYS = ['jackIn', 'beaconHover', 'uiSwitch', 'commsMsg', 'btnClick'];
const HOVER_THROTTLE_MS = 120;
const SPECIFIC_GUARD_MS = 120;
const CLICK_THROTTLE_MS = 50;

class SfxManager {
  constructor() {
    this.instances = {};
    this.preloaded = false;
    this.muted = false;
    this.hasInteracted = false;
    this.lastHoverAt = 0;
    this.lastSpecificSfxAt = 0;
    this.lastClickAt = 0;
    this.introOpenPlayed = false;
  }

  preload() {
    if (this.preloaded || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return;
    }
    this.preloaded = true;

    for (const [key, cfg] of Object.entries(SFX_CONFIG)) {
      try {
        const audio = new Audio(cfg.src);
        audio.preload = 'auto';
        audio.volume = cfg.volume;
        audio.loop = cfg.loop;
        audio.muted = this.muted;
        audio.addEventListener('error', () => {
          // Fail silently if an asset is missing or blocked
        });
        audio.load();
        this.instances[key] = audio;
      } catch {
        // Ignore browser audio construction errors
      }
    }
  }

  _stopOtherShortSfx(activeKey) {
    for (const k of SHORT_SFX_KEYS) {
      if (k === activeKey) continue;
      const other = this.instances[k];
      if (!other) continue;
      try {
        if (!other.paused) {
          other.pause();
          other.currentTime = 0;
        }
      } catch {
        // ignore
      }
    }
  }

  _playShort(key) {
    if (this.muted) return;
    this.preload();
    const audio = this.instances[key];
    if (!audio) return;
    try {
      this._stopOtherShortSfx(key);
      if (key !== 'btnClick' && key !== 'beaconHover') {
        this.lastSpecificSfxAt = Date.now();
      }
      audio.muted = false;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Fail silently
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    for (const audio of Object.values(this.instances)) {
      try {
        audio.muted = this.muted;
      } catch {
        // ignore
      }
    }
    if (this.muted) {
      this.pauseBgLoop();
      this.stopIntroAudio(false);
    } else if (this.hasInteracted) {
      this.startBgLoop();
    }
  }

  isMuted() {
    return this.muted;
  }

  startBgLoop() {
    this.hasInteracted = true;
    if (this.muted) return;
    this.preload();
    const bg = this.instances.bgLoop;
    if (!bg) return;
    try {
      bg.muted = false;
      bg.volume = SFX_CONFIG.bgLoop.volume;
      bg.loop = true;
      if (bg.paused) {
        const p = bg.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      }
    } catch {
      // Fail silently
    }
  }

  pauseBgLoop() {
    const bg = this.instances.bgLoop;
    if (!bg) return;
    try {
      bg.pause();
    } catch {
      // ignore
    }
  }

  playJackIn() {
    this.hasInteracted = true;
    this._playShort('jackIn');
    this.startBgLoop();
  }

  playBeaconHover() {
    const now = Date.now();
    if (now - this.lastHoverAt < HOVER_THROTTLE_MS) return;
    this.lastHoverAt = now;
    this._playShort('beaconHover');
  }

  playUiSwitch() {
    this._playShort('uiSwitch');
  }

  playCommsMsg() {
    this._playShort('commsMsg');
  }

  playBtnClick() {
    const now = Date.now();
    // Never overlap or cut off a specific SFX (jackIn, uiSwitch, commsMsg) triggered by the same click
    if (now - this.lastSpecificSfxAt < SPECIFIC_GUARD_MS) return;
    if (now - this.lastClickAt < CLICK_THROTTLE_MS) return;
    this.lastClickAt = now;
    this._playShort('btnClick');
  }

  resetIntroAudio() {
    this.stopIntroAudio(true);
  }

  syncIntroAudio(videoTimeSecs = 0) {
    if (this.muted) return;
    this.preload();

    const laptopOpen = this.instances.laptopOpen;
    const typing = this.instances.typing;

    // 1. Laptop lid opening sound (0.0s - 2.6s of the intro video)
    if (laptopOpen) {
      try {
        if (videoTimeSecs < 2.3 && !this.introOpenPlayed) {
          this.introOpenPlayed = true;
          laptopOpen.muted = false;
          laptopOpen.volume = SFX_CONFIG.laptopOpen.volume;
          laptopOpen.currentTime = Math.min(2.2, 0.8 + videoTimeSecs);
          const p = laptopOpen.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } else if (videoTimeSecs >= 3.0 && !laptopOpen.paused) {
          laptopOpen.pause();
        }
      } catch {
        // ignore
      }
    }

    // 2. Mechanical keyboard typing sound (1.6s - 9.4s of the intro video)
    if (typing) {
      try {
        if (videoTimeSecs >= 1.6 && videoTimeSecs < 9.4) {
          const targetOffset = Math.min(7.8, Math.max(0, videoTimeSecs - 1.6));
          typing.muted = false;
          typing.volume = SFX_CONFIG.typing.volume;
          if (Math.abs(typing.currentTime - targetOffset) > 0.45) {
            typing.currentTime = targetOffset;
          }
          if (typing.paused) {
            const p = typing.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } else if (!typing.paused) {
          typing.pause();
        }
      } catch {
        // ignore
      }
    }
  }

  stopIntroAudio(resetFlag = true) {
    if (resetFlag) {
      this.introOpenPlayed = false;
    }
    for (const key of ['laptopOpen', 'typing']) {
      const audio = this.instances[key];
      if (!audio) continue;
      try {
        audio.pause();
        if (resetFlag) audio.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }

  cleanup() {
    this.stopIntroAudio(true);
    this.pauseBgLoop();
    for (const audio of Object.values(this.instances)) {
      try {
        audio.pause();
      } catch {
        // ignore
      }
    }
  }
}

export const sfx = new SfxManager();
if (typeof window !== 'undefined') {
  sfx.preload();
}
