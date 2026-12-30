import { BACKDROP_LAYERS, CHARACTER_ASSETS, OWASP_LOGO_ASSETS } from '../data/assets';
import { resolveVideoSources } from '../utils/videoSources';

export interface PreloadProgress {
  loaded: number;
  total: number;
  percent: number;
  stageLabel: string;
  done: boolean;
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve(); // Never block UI indefinitely on an asset error
    img.src = src;
  });
}

export async function runAssetPreload(
  videoKey: string,
  isMobileViewport: boolean,
  onProgress: (p: PreloadProgress) => void
): Promise<void> {
  const video = resolveVideoSources(videoKey);
  const charUrls = Object.values(CHARACTER_ASSETS).map((c) =>
    isMobileViewport ? c.mobileWebp : c.desktopWebp
  );
  const bgUrls = [
    BACKDROP_LAYERS.yellowDawn.sky,
    BACKDROP_LAYERS.yellowDawn.far,
    BACKDROP_LAYERS.yellowDawn.mid,
    BACKDROP_LAYERS.yellowDawn.street,
  ];

  const queue: Array<{ label: string; run: () => Promise<void> }> = [
    { label: 'MOUNTING KERNEL', run: () => preloadImage(OWASP_LOGO_ASSETS.white) },
    { label: 'LOADING OPENER KEYART', run: () => preloadImage('./assets/keyart-night-neon-sharp.webp') },
    { label: 'LOADING OPENER KEYART', run: () => preloadImage('./assets/keyart-original-sharp.webp') },
    { label: 'SYNCING SECTOR FEED', run: () => preloadImage(video.poster) },
    ...charUrls.map((url, idx) => ({
      label: idx < 2 ? 'DECODING RUNNER RIGS' : 'CALIBRATING RIM SHADERS',
      run: () => preloadImage(url),
    })),
    ...bgUrls.map((url) => ({
      label: 'COMPILING SKYLINE LAYERS',
      run: () => preloadImage(url),
    })),
  ];

  let completed = 0;
  const total = queue.length;

  onProgress({
    loaded: 0,
    total,
    percent: 0,
    stageLabel: 'MOUNTING KERNEL',
    done: false,
  });

  await Promise.all(
    queue.map(async (item) => {
      await item.run();
      completed += 1;
      const percent = Math.round((completed / total) * 100);
      onProgress({
        loaded: completed,
        total,
        percent,
        stageLabel: completed === total ? 'SYSTEM READY' : item.label,
        done: completed === total,
      });
    })
  );
}
