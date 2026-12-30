import React, { useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX, Zap } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SITE_CONFIG } from '../data/config';
import { runAssetPreload, type PreloadProgress } from '../services/assetPreloader';
import { isSlowOrSaveDataConnection } from '../utils/videoSources';
import { sfx } from '../utils/sfx.js';

const INTRO_DURATION_SECS = 10;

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

  const [, setPreload] = useState<PreloadProgress>({
    loaded: 0,
    total: 11,
    percent: 0,
    stageLabel: 'MOUNTING KERNEL',
    done: false,
  });

  const [videoErrored, setVideoErrored] = useState(false);
  const [entering, setEntering] = useState(false);
  const [syncSecs, setSyncSecs] = useState<number>(INTRO_DURATION_SECS);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasEnteredRef = useRef(false);
  const enterTimerRef = useRef<number | null>(null);
  const syncIntervalRef = useRef<number | null>(null);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const usePosterOnly = reducedMotion || (isMobile && isSlowOrSaveDataConnection());

  // Reset entry guard whenever intro is replayed
  useEffect(() => {
    if (splashPhase !== 'done') {
      hasEnteredRef.current = false;
      setEntering(false);
      setSyncSecs(INTRO_DURATION_SECS);
      sfx.resetIntroAudio();
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
        if (soundEnabled) {
          sfx.syncIntroAudio(0);
        }
      }
      runAssetPreload(videoParam, isMobile, setPreload);
    } else {
      sfx.stopIntroAudio(true);
    }
    return () => {
      sfx.stopIntroAudio(true);
    };
  }, [splashPhase, videoParam, isMobile]);

  // Procedural Canvas fallback when <video> fails
  useEffect(() => {
    if (!videoErrored || splashPhase === 'done') return;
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

  const clearTimers = () => {
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (syncIntervalRef.current !== null) {
      window.clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }
  };

  const finishIntroOnce = () => {
    if (hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    clearTimers();
    sfx.stopIntroAudio(true);
    setEntering(false);
    setSplashPhase('done');
  };

  // 8-second auto-sync timer on single-screen intro
  useEffect(() => {
    if (splashPhase === 'done' || reducedMotion || fxPaused) return;
    syncIntervalRef.current = window.setInterval(() => {
      setSyncSecs((prev) => {
        if (prev <= 1) {
          finishIntroOnce();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimers();
    };
  }, [splashPhase, reducedMotion, fxPaused]);

  const handleJackIn = () => {
    if (hasEnteredRef.current || entering) return;
    clearTimers();
    sfx.stopIntroAudio(true);
    setSoundChoice(true);
    sfx.setMuted(false);
    sfx.playJackIn();

    if (reducedMotion || fxPaused) {
      finishIntroOnce();
      return;
    }

    setEntering(true);
    enterTimerRef.current = window.setTimeout(() => {
      finishIntroOnce();
    }, 340);
  };

  const handleSkip = () => {
    sfx.stopIntroAudio(true);
    sfx.playUiSwitch();
    if (soundEnabled) {
      sfx.startBgLoop();
    }
    finishIntroOnce();
  };

  const toggleIntroSound = () => {
    const next = !soundEnabled;
    setSoundChoice(next);
    sfx.setMuted(!next);
    if (next) {
      sfx.syncIntroAudio(videoRef.current?.currentTime ?? 0);
    } else {
      sfx.stopIntroAudio(false);
    }
  };

  if (splashPhase === 'done') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CyberKavach 2027 Intro Gate"
      className={`fixed inset-0 z-[100] bg-[#050608] text-[#EEF2F6] overflow-hidden flex flex-col justify-between transition-opacity duration-300 ${
        entering ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Laptop-Intro Video Backdrop (10s frame-matched, bottom-right watermark cropped) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {videoErrored ? (
          <canvas ref={canvasRef} width={1280} height={720} className="w-full h-full object-cover" />
        ) : usePosterOnly ? (
          <img
            src="./assets/video/splash-poster.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-60"
          />
        ) : (
          <video
            ref={videoRef}
            src="./assets/video/laptop-intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            poster="./assets/video/splash-poster.jpg"
            onTimeUpdate={(e) => {
              if (soundEnabled && !entering) {
                sfx.syncIntroAudio(e.currentTarget.currentTime);
              }
            }}
            onEnded={finishIntroOnce}
            onError={() => setVideoErrored(true)}
            className="w-full h-full object-cover object-center opacity-70 scale-[1.12] origin-top-left"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(5,6,8,0.38) 0%, rgba(5,6,8,0.72) 66%, rgba(5,6,8,0.92) 100%)',
          }}
        />
      </div>

      {/* Top Bar: Left Badge + Right SOUND & SKIP INTRO */}
      <div className="relative z-30 flex items-center justify-between gap-2 px-3 sm:px-8 pt-4 sm:pt-5">
        <div className="px-2.5 sm:px-3 py-1.5 border border-[#00F0FF]/35 bg-[#0B0F14]/80 font-mono-hud text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#00F0FF] whitespace-nowrap shrink-0">
          OWASP PCCOE &bull; 2027
        </div>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleIntroSound}
            aria-pressed={soundEnabled}
            className={`cyber-btn cyber-btn-compact font-mono-hud uppercase tracking-wider !min-h-[34px] sm:!min-h-[40px] !px-2.5 sm:!px-3.5 !py-1.5 !text-[10px] sm:!text-xs ${
              soundEnabled
                ? 'cyber-btn-ghost-yellow'
                : 'cyber-btn-ghost'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" /> : <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />}
            <span>{soundEnabled ? 'SOUND ON' : 'SOUND OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="cyber-btn cyber-btn-ghost cyber-btn-compact font-mono-hud uppercase tracking-wider !min-h-[34px] sm:!min-h-[40px] !px-2.5 sm:!px-3.5 !py-1.5 !text-[10px] sm:!text-xs"
          >
            <span>SKIP INTRO</span>
            <SkipForward className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Center Lockup: CYBERKAVACH Brush Wordmark + Primary Yellow CTA */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-full max-w-[90vw] sm:max-w-[660px] mx-auto">
          <img
            src="./assets/logo/cyberkavach-brush-wordmark.webp"
            alt="CYBERKAVACH"
            width={1123}
            height={120}
            draggable={false}
            className="w-full h-auto select-none block mx-auto"
            style={{
              filter:
                'drop-shadow(3px 2px 0px rgba(255,46,136,0.7)) drop-shadow(0 0 18px rgba(255,236,0,0.22))',
            }}
          />
        </div>

        <p className="mt-4 cyber-subtitle text-xs sm:text-base">
          2027 &bull; SECTOR-07 &mdash; {SITE_CONFIG.taglineSecondary}
        </p>

        <div className="mt-6 sm:mt-7 flex flex-col items-center gap-3 w-full max-w-[300px] sm:max-w-none sm:w-auto">
          <button
            type="button"
            onClick={handleJackIn}
            className="cyber-btn cyber-btn-primary w-full sm:w-auto font-display font-black uppercase tracking-widest !text-xs sm:!text-base !min-h-[44px] sm:!min-h-[50px]"
          >
            <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>JACK IN &bull; ENTER NIGHT CITY</span>
          </button>

          {!reducedMotion && !fxPaused && (
            <div className="w-52 space-y-1">
              <div className="flex items-center justify-between font-mono-hud text-[10px] text-[#A6B4C4]/80 tabular-nums">
                <span>GRID SYNC</span>
                <span>{syncSecs}s</span>
              </div>
              <div className="h-1 w-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FF2E88] via-[#FFEC00] to-[#00F0FF] transition-all duration-700 ease-linear"
                  style={{ width: `${((INTRO_DURATION_SECS - syncSecs) / INTRO_DURATION_SECS) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Status Strip */}
      <div className="relative z-20 px-4 sm:px-8 pb-5 flex items-center justify-between font-mono-hud text-[11px] text-[#A6B4C4]/70">
        <span>{SITE_CONFIG.datesDisplay.toUpperCase()}</span>
        <span>PCCOE, PUNE &bull; IST</span>
      </div>
    </div>
  );
};
