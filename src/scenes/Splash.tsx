import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Volume2, VolumeX, SkipForward, PhoneIncoming, Terminal } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SITE_CONFIG } from '../data/config';
import { CHARACTER_ASSETS } from '../data/assets';
import { runAssetPreload, type PreloadProgress } from '../services/assetPreloader';
import { isSlowOrSaveDataConnection, resolveVideoSources } from '../utils/videoSources';
import { audioEngine } from '../utils/audioEngine';
import { GlyphMark } from '../components/GlyphMark';
import { CharacterLayer } from '../components/CharacterLayer';
import { CyberpunkTitle } from '../components/CyberpunkTitle';

const BOOT_LINES = [
  'MOUNTING KERNEL • OWASP_PCCOE_CORE_v2.6',
  'SYNCING NEURAL LINK :: SECTOR-07_NIGHT_GRID',
  'ACTIVATING CAM_01..CAM_06 SURVEILLANCE FEEDS',
  'DECRYPTING HOLOGRAPHIC INTERFACE... OK',
  'STATUS: READY FOR OPERATOR INITIALIZATION',
];

const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=';
const TARGET_TITLE = 'CYBERKAVACH';

export const Splash: React.FC = () => {
  const {
    splashPhase,
    setSplashPhase,
    soundEnabled,
    setSoundChoice,
    reducedMotion,
    fxPaused,
    videoParam,
  } = useAppState();

  const [preload, setPreload] = useState<PreloadProgress>({
    loaded: 0,
    total: 11,
    percent: 0,
    stageLabel: 'MOUNTING KERNEL',
    done: false,
  });

  const [glyphProgress, setGlyphProgress] = useState(0);
  const [videoVisible, setVideoVisible] = useState(false);
  const [videoErrored, setVideoErrored] = useState(false);
  const [forceFallbackVideo, setForceFallbackVideo] = useState(false);
  const [visibleBootLines, setVisibleBootLines] = useState(0);
  const [showHolocall, setShowHolocall] = useState(false);
  const [decodedTitle, setDecodedTitle] = useState(TARGET_TITLE);
  const [titleRevealed, setTitleRevealed] = useState(false);
  const [glitchBurst] = useState(false);
  const [charStage, setCharStage] = useState<number>(0); // 0 hidden, 1 rim, 2..5 reveal 1 by 1
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [warping, setWarping] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [soundCountdown, setSoundCountdown] = useState<number | null>(null);
  const [withSoundMode, setWithSoundMode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const hasEnteredRef = useRef(false);
  const soundIntervalRef = useRef<number | null>(null);
  const enterTimeoutRef = useRef<number | null>(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const usePosterOnly = reducedMotion || (isMobile && isSlowOrSaveDataConnection());
  const videoSources = resolveVideoSources(videoParam, forceFallbackVideo);

  // Run real asset preloading behind the Sound Gate
  useEffect(() => {
    if (splashPhase === 'done') return;
    runAssetPreload(videoParam, isMobile, setPreload);
  }, [splashPhase, videoParam, isMobile]);

  // Procedural Canvas fallback when <video> fails
  useEffect(() => {
    if (!videoErrored || splashPhase !== 'cinematic') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const drops = Array.from({ length: 65 }, () => ({
      x: Math.random() * 1280,
      y: Math.random() * 720,
      len: 16 + Math.random() * 34,
      spd: 6 + Math.random() * 9,
      col: Math.random() > 0.5 ? '#00F0FF' : '#FF2E88',
    }));

    const render = () => {
      ctx.fillStyle = 'rgba(5, 6, 8, 0.25)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const d of drops) {
        ctx.strokeStyle = d.col;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x, d.y + d.len);
        ctx.stroke();
        d.y += d.spd;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * canvas.width;
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [videoErrored, splashPhase]);

  const clearAllTimers = () => {
    timelineRef.current?.kill();
    if (soundIntervalRef.current !== null) {
      window.clearInterval(soundIntervalRef.current);
      soundIntervalRef.current = null;
    }
    if (enterTimeoutRef.current !== null) {
      window.clearTimeout(enterTimeoutRef.current);
      enterTimeoutRef.current = null;
    }
  };

  const enterOpenerOnce = () => {
    if (hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    clearAllTimers();
    setSoundCountdown(null);
    setWarping(false);
    setSplashPhase('done');
  };

  const handleWarpAndEnter = () => {
    if (hasEnteredRef.current || warping) return;
    clearAllTimers();
    setSoundCountdown(null);
    setWarping(true);
    audioEngine.playUiBlip(soundEnabled, 1040);

    if (reducedMotion || fxPaused) {
      enterOpenerOnce();
      return;
    }

    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 85);
    enterTimeoutRef.current = window.setTimeout(() => {
      enterOpenerOnce();
    }, 320);
  };

  const handleSkip = () => {
    audioEngine.playUiBlip(soundEnabled, 740);
    enterOpenerOnce();
  };

  const startCinematic = (enableAudio: boolean) => {
    hasEnteredRef.current = false;
    clearAllTimers();
    setSoundChoice(enableAudio);
    setWithSoundMode(enableAudio);
    audioEngine.unlockAndStartAmbient(enableAudio);
    if (enableAudio) {
      audioEngine.playBassHit(true);
    }

    if (reducedMotion) {
      enterOpenerOnce();
      return;
    }

    // Reset state
    setGlyphProgress(0);
    setVideoVisible(false);
    setVisibleBootLines(0);
    setShowHolocall(false);
    setTitleRevealed(false);
    setCharStage(0);
    setReadyToEnter(enableAudio);
    setSoundCountdown(enableAudio ? 8 : null);
    setSplashPhase('cinematic');
  };

  // Cinematic reveal timeline + 8s countdown for ENTER WITH SOUND (or ~1.55s auto-enter for SILENT)
  useEffect(() => {
    if (splashPhase !== 'cinematic') return;

    const proxy = { glyph: 0, decode: 0 };
    const tl = gsap.timeline();
    timelineRef.current = tl;

    tl.to(proxy, {
      glyph: 1,
      duration: 0.4,
      ease: 'power2.out',
      onUpdate: () => setGlyphProgress(proxy.glyph),
    });

    tl.call(() => {
      setVideoVisible(true);
      setVisibleBootLines(BOOT_LINES.length);
      setShowHolocall(true);
      setTitleRevealed(true);
    }, [], 0.25);

    tl.to(
      proxy,
      {
        decode: 1,
        duration: 0.6,
        ease: 'none',
        onUpdate: () => {
          const locked = Math.floor(proxy.decode * TARGET_TITLE.length);
          const next = TARGET_TITLE.split('')
            .map((ch, idx) =>
              idx < locked ? ch : CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)]
            )
            .join('');
          setDecodedTitle(next);
        },
        onComplete: () => {
          setDecodedTitle(TARGET_TITLE);
          setCharStage(5);
        },
      },
      0.35
    );

    tl.call(() => {
      setReadyToEnter(true);
    }, [], 1.0);

    if (!withSoundMode) {
      tl.call(() => {
        enterOpenerOnce();
      }, [], 1.55);
    }

    return () => {
      tl.kill();
    };
  }, [splashPhase, withSoundMode]);

  // 8-second countdown interval when entered with sound
  useEffect(() => {
    if (splashPhase !== 'cinematic' || !withSoundMode) return;
    setSoundCountdown(8);
    soundIntervalRef.current = window.setInterval(() => {
      setSoundCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (soundIntervalRef.current !== null) {
            window.clearInterval(soundIntervalRef.current);
            soundIntervalRef.current = null;
          }
          enterOpenerOnce();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (soundIntervalRef.current !== null) {
        window.clearInterval(soundIntervalRef.current);
        soundIntervalRef.current = null;
      }
      if (enterTimeoutRef.current !== null) {
        window.clearTimeout(enterTimeoutRef.current);
        enterTimeoutRef.current = null;
      }
    };
  }, [splashPhase, withSoundMode]);

  if (splashPhase === 'done') return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="CyberKavach 2026 Intro Gate"
      className="fixed inset-0 z-[100] bg-[#050608] text-[#EEF2F6] overflow-hidden flex flex-col justify-between"
    >
      {/* Top Bar with Persistent Skip */}
      <div className="relative z-40 flex items-center justify-between px-4 sm:px-8 pt-4">
        <div className="font-mono-hud text-xs uppercase tracking-[0.22em] text-[#0CFF0E]">
          OWASP PCCOE &bull; SECTOR-07
        </div>
        <button
          type="button"
          onClick={handleSkip}
          className="chamfer-btn px-4 py-2.5 border border-white/25 bg-[#0B0F14]/90 hover:border-[#00F0FF] text-xs font-mono-hud uppercase tracking-wider text-white min-h-[44px] flex items-center gap-2 cursor-pointer"
        >
          <span>SKIP</span>
          <SkipForward className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
        </button>
      </div>

      {/* STAGE 1: SOUND GATE + REAL ASSET LOADER */}
      {splashPhase === 'sound-gate' && (
        <div className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto">
          <div className="relative mb-6">
            <div
              className="absolute inset-0 rounded-full blur-2xl opacity-40"
              style={{ background: 'radial-gradient(circle, #0CFF0E 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <GlyphMark className="relative w-20 h-36 sm:w-24 sm:h-44 text-[#0CFF0E] mx-auto" />
          </div>

          <p className="font-mono-hud text-xs uppercase tracking-[0.26em] text-[#00F0FF] mb-3">
            {SITE_CONFIG.organiser}
          </p>
          <CyberpunkTitle
            text="CYBERKAVACH"
            subText="2 0 2 6"
            katakana=""
            editionBadge=""
            variant="dark"
            className="w-full max-w-md mx-auto mb-6 flex flex-col items-center"
          />

          {/* Real Asset Preloader Bar */}
          <div className="w-full max-w-md mb-8 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-hud text-[#A6B4C4]">
              <span>{preload.stageLabel}</span>
              <span className="text-[#00F0FF] font-bold">{preload.percent}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#0B0F14] border border-white/15 overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${preload.percent}%`,
                  background: 'linear-gradient(90deg, #0CFF0E 0%, #00F0FF 55%, #FF2E88 100%)',
                }}
              />
            </div>
          </div>

          {reducedMotion ? (
            <button
              type="button"
              disabled={!preload.done}
              onClick={() => startCinematic(false)}
              className="chamfer-btn px-8 py-3.5 bg-[#00F0FF] disabled:opacity-40 text-[#050608] font-display font-bold uppercase tracking-wider min-h-[48px] cursor-pointer"
            >
              ENTER SYSTEM
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-lg">
              <button
                type="button"
                disabled={!preload.done}
                onClick={() => startCinematic(true)}
                className="chamfer-btn flex-1 px-6 py-3.5 bg-[#FF2E88] hover:bg-[#ff4697] disabled:opacity-40 text-[#050608] font-display font-bold text-sm uppercase tracking-wider min-h-[48px] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-[0_0_24px_rgba(255,46,136,0.45)]"
              >
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ENTER WITH SOUND</span>
              </button>

              <button
                type="button"
                disabled={!preload.done}
                onClick={() => startCinematic(false)}
                className="chamfer-btn flex-1 px-6 py-3.5 border border-[#00F0FF]/70 bg-[#0B0F14] hover:bg-[#00F0FF]/15 disabled:opacity-40 text-[#00F0FF] font-display font-bold text-sm uppercase tracking-wider min-h-[48px] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ENTER SILENT</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 2: CINEMATIC SPLASH TIMELINE */}
      {splashPhase === 'cinematic' && (
        <div
          className={`relative flex-1 flex flex-col justify-between transition-transform duration-1000 ease-in ${
            warping ? 'scale-125 opacity-80' : 'scale-100'
          }`}
        >
          {/* Video / Poster / Canvas Fallback Background */}
          <div
            className={`fixed inset-0 z-0 transition-opacity duration-700 ${
              videoVisible ? 'opacity-100' : 'opacity-0'
            }`}
            aria-hidden="true"
          >
            {videoErrored ? (
              <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-cover" />
            ) : usePosterOnly ? (
              <img
                src={videoSources.poster}
                alt=""
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <video
                key={videoParam === 'splash' ? 'city-splash' : videoSources.webm}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster={videoSources.poster}
                onError={() => {
                  if (!forceFallbackVideo && !videoSources.isFallback) {
                    setForceFallbackVideo(true);
                  } else {
                    setVideoErrored(true);
                  }
                }}
                className="w-full h-full object-cover object-center scale-[1.14] origin-top-left"
              >
                {videoParam === 'splash' ? (
                  <source src="./assets/city/nightcity-1.mp4" type="video/mp4" />
                ) : (
                  <>
                    <source src={videoSources.webm} type="video/webm" />
                    <source src={videoSources.mp4} type="video/mp4" />
                  </>
                )}
              </video>
            )}

            {/* Center radial dark readability overlay + bottom-right corner mask over video */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 44%, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0.52) 55%, rgba(5,6,8,0.88) 100%)',
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-44 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, #050608 26%, rgba(5,6,8,0.82) 60%, rgba(5,6,8,0) 100%)',
              }}
            />
            <div
              className="absolute right-0 bottom-0 w-72 h-44 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at 92% 88%, #050608 42%, rgba(5,6,8,0.92) 65%, transparent 100%)',
              }}
            />

            {/* Surveillance CAM_01..CAM_06 grid behind title */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 pointer-events-none opacity-25">
              {['CAM_01', 'CAM_02', 'CAM_03', 'CAM_04', 'CAM_05', 'CAM_06'].map((cam) => (
                <div key={cam} className="border border-white/10 p-3 flex items-start justify-between">
                  <span className="font-mono-hud text-[10px] text-[#00F0FF]">{cam} &bull; REC</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D6D]" />
                </div>
              ))}
            </div>
            <div className="hud-scanlines absolute inset-0 pointer-events-none" />
          </div>

          {/* Foreground HUD Panels: Boot Terminal + Incoming Holocall */}
          <div className="relative z-20 max-w-[1440px] mx-auto w-full px-4 sm:px-8 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-4 items-start">
            {/* Boot Terminal (left) */}
            <div className="lg:col-span-5 chamfer-panel border border-[#00F0FF]/40 bg-[#050608]/85 p-2.5 sm:p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono-hud text-[#00F0FF] mb-1.5 border-b border-white/10 pb-1">
                <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>BOOT_SEQUENCE &bull; KERNEL LOG</span>
              </div>
              <div className="font-mono-hud text-[10px] sm:text-xs space-y-0.5 sm:space-y-1 min-h-[54px] sm:min-h-[84px]" aria-live="polite">
                {BOOT_LINES.slice(0, visibleBootLines).map((line, i) => (
                  <p key={i} className={`${i < visibleBootLines - 2 ? 'hidden sm:block' : ''} ${i === BOOT_LINES.length - 1 ? 'text-[#0CFF0E]' : 'text-[#EEF2F6]'}`}>
                    <span className="text-[#00F0FF] mr-1.5">&gt;</span>
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Center Glyph Stroke Draw */}
            <div className="lg:col-span-3 flex justify-center py-0.5">
              <GlyphMark
                strokeDrawProgress={glyphProgress}
                className={`w-9 h-16 sm:w-14 sm:h-24 text-[#0CFF0E] drop-shadow-[0_0_14px_rgba(12,255,14,0.85)] transition-transform duration-300 ${
                  glyphProgress >= 0.95 ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>

            {/* Hazard-tape Incoming Holocall Card (right) */}
            <div
              className={`lg:col-span-4 transition-all duration-500 ${
                showHolocall ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
              }`}
            >
              <div className="chamfer-panel border border-[#FCEE0A]/70 bg-[#050608]/90 overflow-hidden">
                <div className="hazard-stripe h-1.5 sm:h-2 w-full" aria-hidden="true" />
                <div className="p-2 sm:p-3 flex items-center gap-2.5 sm:gap-3">
                  <img
                    src={CHARACTER_ASSETS.lucy.mobileWebp}
                    alt="Lucy holocall portrait"
                    className="w-10 h-10 sm:w-12 sm:h-12 border border-[#00F0FF]/50 object-cover object-top bg-[#0B0F14]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono-hud text-[#FCEE0A] uppercase">
                      <PhoneIncoming className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">HOLOCALL &bull; {CHARACTER_ASSETS.lucy.handle}</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#EEF2F6] truncate mt-0.5">
                      "Sector-07 grid is live. Pick your gig."
                    </p>
                  </div>
                  <div className="flex items-end gap-0.5 h-5 sm:h-6" aria-hidden="true">
                    {[40, 85, 55, 100, 65].map((pct, idx) => (
                      <span
                        key={idx}
                        className="w-1 bg-[#00F0FF]"
                        style={{ height: `${pct}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Center Title Decode + Cyberpunk Wordmark */}
          <div className="relative z-20 text-center px-4 my-auto py-2">
            <div className="inline-block relative max-w-xl w-full">
              {titleRevealed && decodedTitle === TARGET_TITLE ? (
                <CyberpunkTitle
                  text="CYBERKAVACH"
                  subText=""
                  katakana=""
                  editionBadge=""
                  variant="dark"
                  className="w-full max-w-xl mx-auto"
                />
              ) : (
                <h1
                  className={`font-cyber -skew-x-12 text-4xl sm:text-6xl lg:text-7xl uppercase tracking-tight transition-opacity duration-300 ${
                    titleRevealed ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    color: '#FCEE0A',
                    textShadow: glitchBurst
                      ? '-4px 0 #FF2E88, 4px 0 #00F0FF'
                      : '-2px 0 #FF2E88, 3px 3px 0 #00F0FF',
                  }}
                >
                  {decodedTitle}
                </h1>
              )}
            </div>

            <p
              className={`mt-2 font-mono-hud text-xs sm:text-sm uppercase tracking-[0.25em] text-[#FCEE0A] transition-opacity duration-500 ${
                titleRevealed ? 'opacity-100' : 'opacity-0'
              }`}
            >
              2026 &bull; SECTOR-07 &mdash; {SITE_CONFIG.taglineSecondary}
            </p>

            {/* JACK IN CTA + 8s Sound Countdown */}
            <div
              className={`mt-5 flex flex-col items-center gap-2.5 transition-all duration-500 ${
                readyToEnter ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={handleWarpAndEnter}
                className="chamfer-btn px-8 py-3.5 bg-[#FCEE0A] hover:bg-[#fff347] text-[#050608] font-display font-black text-sm sm:text-base uppercase tracking-widest min-h-[48px] shadow-[0_0_26px_rgba(252,238,10,0.55)] cursor-pointer"
              >
                JACK IN
              </button>
              {soundCountdown !== null && (
                <div className="w-56 space-y-1">
                  <div className="flex items-center justify-between font-mono-hud text-[11px] text-[#00F0FF] tabular-nums">
                    <span>ENTERING OPENER</span>
                    <span>{soundCountdown}s</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#0B0F14] border border-white/15 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF2E88] via-[#FCEE0A] to-[#00F0FF] transition-all duration-700 ease-linear"
                      style={{ width: `${((8 - soundCountdown) / 8) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lower Third: 4 Characters Rim-Lit -> Color Reveal */}
          <div className="relative z-20 max-w-5xl mx-auto w-full px-4 flex items-end justify-center gap-1 sm:gap-6 pointer-events-none -mb-2">
            {(
              [
                { asset: CHARACTER_ASSETS.david, step: 2, depth: 'front' as const },
                { asset: CHARACTER_ASSETS.lucy, step: 3, depth: 'front' as const },
                { asset: CHARACTER_ASSETS.rebecca, step: 4, depth: 'mid' as const },
                { asset: CHARACTER_ASSETS.maine, step: 5, depth: 'mid' as const },
              ] as const
            ).map(({ asset, step, depth }) => {
              const phase =
                charStage === 0 ? 'hidden' : charStage >= step ? 'revealed' : 'rim-only';
              return (
                <CharacterLayer
                  key={asset.id}
                  character={asset}
                  mood="yellow-dawn"
                  depth={depth}
                  silhouettePhase={phase}
                  heightClass="h-[115px] sm:h-[185px] lg:h-[225px]"
                  showHoverTag={false}
                />
              );
            })}

            {/* Fog band over bottom 15% */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-14 pointer-events-none z-30"
              style={{
                background: 'linear-gradient(to top, #050608 22%, rgba(5,6,8,0) 100%)',
              }}
            />
          </div>

          {/* Bottom-right telemetry caption plate on desktop (never overlaps characters on mobile) */}
          <div
            aria-hidden="true"
            className="hidden lg:block fixed right-4 bottom-12 z-30 chamfer-panel border border-white/15 bg-[#050608]/95 px-4 py-2.5 text-right pointer-events-none min-w-[175px]"
          >
            <div className="font-mono-hud text-[10px] tracking-widest text-[#00F0FF] uppercase">
              CAM_07 &bull; NIGHT_GRID
            </div>
            <div className="font-mono-hud text-[10px] text-[#A6B4C4]">
              OWASP PCCOE &bull; 2026
            </div>
          </div>
        </div>
      )}

      {/* Warp Speed Streaks + Single Soft Flash (<100ms) */}
      {warping && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at center, transparent 15%, rgba(0, 240, 255, 0.32) 70%, #050608 100%)',
          }}
        />
      )}
      {flashActive && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[60] pointer-events-none bg-[#D9FCFF]/60"
        />
      )}

      {/* Bottom HUD Bar (covers Gemini bottom-right corner sparkle mark cleanly per Section 17) */}
      <div className="relative z-40 h-11 border-t border-white/15 bg-[#050608]/95 px-4 sm:px-8 flex items-center justify-between text-[11px] font-mono-hud text-[#A6B4C4]">
        <span>FEED: {videoSources.key}</span>
        <span>PCCOE, Pune &bull; IST</span>
      </div>
    </div>
  );
};
