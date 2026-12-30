import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const OPENER_V3_FRAGMENT_SHADER = `
uniform sampler2D uDawnMap;
uniform sampler2D uNightMap;
uniform sampler2D uDepthMap;
uniform sampler2D uCharMask;
uniform sampler2D uSpineMask;
uniform sampler2D uTowerMask;
uniform sampler2D uTowerScreenTex;

uniform vec2 uResolution;
uniform vec2 uTexSize;
uniform vec2 uPointer;        // normalized -1..1
uniform vec2 uLensCenterPx;   // CSS/pixel coords from top-left
uniform float uLensRadiusPx;  // current lens radius in px (0 when disabled)
uniform float uNightMix;      // 0..1 full night override
uniform float uIntroTime;     // seconds since opener mount
uniform float uFxTime;        // continuous seconds for idle loops
uniform float uPushScale;     // 1.10 -> 1.00
uniform float uReducedMotion; // 1.0 if reduced motion or paused
uniform float uHoverFar;      // 0..1 when hovering far buildings

varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 coverUv(vec2 uv, vec2 planeRes, vec2 texRes, vec2 objPos) {
  float planeAspect = planeRes.x / max(1.0, planeRes.y);
  float texAspect = texRes.x / max(1.0, texRes.y);
  vec2 scale = planeAspect > texAspect
    ? vec2(1.0, texAspect / planeAspect)
    : vec2(planeAspect / texAspect, 1.0);
  return (uv - objPos) * scale + objPos;
}

vec3 sharpenSample(sampler2D tex, vec2 uv, vec2 texel, float amount) {
  vec3 c = texture2D(tex, uv).rgb;
  vec3 n = texture2D(tex, uv + vec2(0.0, texel.y)).rgb;
  vec3 s = texture2D(tex, uv - vec2(0.0, texel.y)).rgb;
  vec3 e = texture2D(tex, uv + vec2(texel.x, 0.0)).rgb;
  vec3 w = texture2D(tex, uv - vec2(texel.x, 0.0)).rgb;
  vec3 lap = c * 4.0 - (n + s + e + w);
  return clamp(c + lap * amount, 0.0, 1.0);
}

void main() {
  float planeAspect = uResolution.x / max(1.0, uResolution.y);
  // Crop anchor near top of art so David's HEAD is always visible on desktop & mobile
  vec2 objPos = planeAspect < 0.85 ? vec2(0.5, 0.20) : vec2(0.5, 0.25);
  vec2 cuv = coverUv(vUv, uResolution, uTexSize, objPos);
  cuv = (cuv - objPos) / uPushScale + objPos;

  // Subtle handheld sway (+-1.2px at ~0.3 Hz)
  if (uReducedMotion < 0.5) {
    vec2 swayPx = vec2(
      sin(uFxTime * 1.88) * 1.2,
      cos(uFxTime * 1.42) * 0.9
    );
    cuv += swayPx / max(vec2(1.0), uResolution);
  }

  vec2 clampedUv = clamp(cuv, 0.002, 0.998);
  float depth = texture2D(uDepthMap, clampedUv).r;
  float charMask = smoothstep(0.25, 0.75, texture2D(uCharMask, clampedUv).r);

  // Depth parallax (character moves slightly more than far sky)
  float parallaxDepth = mix(min(depth, 0.45), 0.78, charMask);
  vec2 shift = uPointer * (parallaxDepth - 0.28) * vec2(0.010, 0.005);
  vec2 finalUv = clamp(cuv - shift, 0.002, 0.998);

  // Very faint heat haze above rooftops (far sky only, never on character)
  if (uReducedMotion < 0.5 && charMask < 0.05 && depth < 0.28) {
    float n = noise2d(finalUv * vec2(45.0, 28.0) + vec2(0.0, -uFxTime * 1.6));
    finalUv += (n - 0.5) * 0.0005 * (1.0 - depth / 0.28);
  }

  vec2 texel = 1.0 / uTexSize;
  float edgeDist = length(vUv - 0.5);
  // Subtle sharpen (keep crisp anime line art sharp without ringing/halos)
  float sharpenAmt = mix(0.06, 0.12, charMask);

  // Item 1 (0.9s - 1.3s): Base scene (Night Neon) neon-tube power-on (2 quick dips, <= 3 flashes/s)
  float baseGain = 1.0;
  if (uReducedMotion < 0.5) {
    if (uIntroTime < 0.9) {
      baseGain = 0.0;
    } else if (uIntroTime < 1.3) {
      float t = uIntroTime - 0.9; // 0..0.4
      float dip1 = smoothstep(0.04, 0.09, t) * (1.0 - smoothstep(0.09, 0.14, t));
      float dip2 = smoothstep(0.19, 0.24, t) * (1.0 - smoothstep(0.24, 0.30, t));
      baseGain = clamp(smoothstep(0.0, 0.05, t) - 0.68 * dip1 - 0.55 * dip2, 0.0, 1.0);
    }
  }

  // Item 2: Night base with 4-point Sparkle lens revealing Yellow Dawn inside
  vec2 fragPx = vec2(vUv.x * uResolution.x, (1.0 - vUv.y) * uResolution.y);
  vec2 dVec = fragPx - uLensCenterPx;
  float safeRad = max(1.0, uLensRadiusPx);
  // 4-point concave sparkle SDF (astroid/star shape) when scanning; blends to full screen when expanded
  float expandRatio = clamp((safeRad - 220.0) / 500.0, 0.0, 1.0);
  float sparkleNorm = pow(abs(dVec.x) / safeRad, 0.58) + pow(abs(dVec.y) / safeRad, 0.58);
  float circleNorm = length(dVec) / safeRad;
  float shapeNorm = mix(sparkleNorm, circleNorm, expandRatio);
  float lensMask = uLensRadiusPx > 1.0
    ? 1.0 - smoothstep(0.97, 1.02, shapeNorm)
    : 0.0;
  float totalDawnMix = clamp(max(uNightMix, lensMask), 0.0, 1.0);

  vec3 nightCol = vec3(0.0);
  if (totalDawnMix < 0.99) {
    nightCol = sharpenSample(uNightMap, finalUv, texel, sharpenAmt) * baseGain;
  }

  vec3 dawnCol = vec3(0.0);
  if (totalDawnMix > 0.01) {
    dawnCol = sharpenSample(uDawnMap, finalUv, texel, sharpenAmt) * baseGain;
  }

  vec3 baseCol = mix(nightCol, dawnCol, totalDawnMix);

  // Glowing yellow-cyan sparkle rim + subtle flare along the sparkle contour
  if (uLensRadiusPx > 1.0 && uNightMix < 0.98) {
    float rim = smoothstep(0.045, 0.008, abs(shapeNorm - 1.0)) * (1.0 - uNightMix);
    float outerGlow = exp(-abs(shapeNorm - 1.0) * 14.0) * 0.45 * (1.0 - uNightMix);
    vec3 sparkleEdgeCol = mix(vec3(0.99, 0.93, 0.04), vec3(0.0, 0.94, 1.0), 0.3);
    baseCol += sparkleEdgeCol * (rim * 0.95 + outerGlow);
  }

  // Item 1 (2.4s+): Tower screen hologram (katakana + 1-2 JAN 2027 scrolling upward)
  float towerOn = uReducedMotion > 0.5 ? 1.0 : smoothstep(2.35, 2.75, uIntroTime);
  float towerMask = texture2D(uTowerMask, finalUv).r;
  if (towerOn > 0.01 && towerMask > 0.02) {
    vec2 screenUv = fract(finalUv * vec2(7.5, 4.2) + vec2(0.0, -uFxTime * 0.18));
    vec3 holo = texture2D(uTowerScreenTex, screenUv).rgb;
    baseCol = baseCol + holo * towerMask * towerOn * 0.60 * (1.0 - baseCol * 0.5);
  }

  // Item 1 (3.0s+): Flying vehicle crossing between far buildings and David with light trail
  if (uReducedMotion < 0.5 && uIntroTime > 3.0) {
    float cycle = fract((uIntroTime - 3.0) / 6.5);
    if (cycle < 0.42) {
      float p = cycle / 0.42;
      vec2 carPos = vec2(mix(-0.08, 1.08, p), 0.34 - sin(p * 3.14159) * 0.03);
      vec2 dCar = (finalUv - carPos) * vec2(1.0, 1.8);
      float hull = exp(-dot(dCar, dCar) * 26000.0);
      float trailX = clamp((carPos.x - finalUv.x) / 0.14, 0.0, 1.0);
      float trailY = exp(-abs(finalUv.y - carPos.y) * 280.0);
      float trail = (finalUv.x < carPos.x && finalUv.x > carPos.x - 0.14) ? (1.0 - trailX) * trailY : 0.0;
      float occ = (1.0 - charMask) * smoothstep(0.55, 0.25, depth);
      vec3 carGlow = vec3(1.0, 0.18, 0.53) * trail * 0.85 + vec3(0.0, 0.94, 1.0) * hull * 1.4;
      baseCol += carGlow * occ;
    }
  }

  // Crisp Spine LED pulse (sampled sharply — zero muddy blur blob over David's jacket)
  vec3 spineSample = texture2D(uSpineMask, finalUv).rgb;
  float spineRaw = max(spineSample.r, max(spineSample.g, spineSample.b));
  float spineRegion =
    smoothstep(0.45, 0.48, finalUv.x) * (1.0 - smoothstep(0.54, 0.57, finalUv.x)) *
    smoothstep(0.36, 0.42, finalUv.y) * (1.0 - smoothstep(0.84, 0.90, finalUv.y));
  float spineVal = smoothstep(0.48, 0.92, spineRaw) * spineRegion;
  float yFromBottom = 1.0 - finalUv.y;
  float spineReveal = 1.0;
  float redPhase = 0.0;
  float greenPhase = 1.0;
  if (uReducedMotion < 0.5) {
    float waveP = clamp((uIntroTime - 0.2) / 0.9, 0.0, 1.0);
    float easeOutP = 1.0 - pow(1.0 - waveP, 2.0);
    spineReveal = smoothstep(yFromBottom - 0.05, yFromBottom + 0.02, easeOutP * 1.08);
    redPhase = smoothstep(0.2, 0.55, uIntroTime) * (1.0 - smoothstep(0.65, 1.1, uIntroTime));
    greenPhase = smoothstep(0.55, 1.05, uIntroTime);
  }
  float cursorProx = 1.0 + 0.22 * exp(-length(fragPx - uLensCenterPx) / 220.0);
  vec3 spineColor = mix(vec3(0.05, 1.0, 0.08), vec3(1.0, 0.22, 0.35), redPhase * (1.0 - greenPhase * 0.7));
  float spinePulse = uReducedMotion > 0.5 ? 0.5 : 0.45 + 0.25 * sin(uFxTime * 2.2);
  baseCol += spineColor * spineVal * spineReveal * spinePulse * cursorProx * 0.28;

  // Item 5: Dust motes & embers (subtle, depth-sized)
  if (uReducedMotion < 0.5) {
    float emberSum = 0.0;
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      vec2 seed = vec2(fi * 17.31, fi * 43.17);
      vec2 pos = vec2(
        fract(hash12(seed) + uFxTime * (0.012 + 0.015 * hash12(seed + 1.0))),
        fract(hash12(seed + 2.0) - uFxTime * (0.018 + 0.02 * hash12(seed + 3.0)))
      );
      float dMote = length((vUv - pos) * vec2(planeAspect, 1.0));
      float sz = mix(0.0022, 0.0055, hash12(seed + 4.0));
      emberSum += smoothstep(sz, 0.0, dMote) * 0.28;
    }
    baseCol += vec3(1.0, 0.82, 0.25) * emberSum * (0.4 + 0.6 * (1.0 - charMask));
  }

  // Item 5: Single light-leak streak sweeping across at ~4.0s
  if (uReducedMotion < 0.5 && uIntroTime > 3.6 && uIntroTime < 5.0) {
    float lp = (uIntroTime - 3.6) / 1.4;
    float streakPos = mix(-0.3, 1.3, lp);
    float diag = vUv.x + vUv.y * 0.35;
    float leak = exp(-pow((diag - streakPos) / 0.12, 2.0)) * sin(lp * 3.14159);
    baseCol += vec3(1.0, 0.65, 0.18) * leak * 0.32;
  }

  // Gentle edge vignette only (zero film grain so anime line art stays razor-sharp)
  float vig = 1.0 - smoothstep(0.62, 1.30, edgeDist) * 0.22;
  baseCol *= vig;

  gl_FragColor = vec4(clamp(baseCol, 0.0, 1.0), 1.0);
}
`;

function createTowerScreenCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#03080D';
    ctx.fillRect(0, 0, 512, 512);
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    const lines = [
      'サイバーカヴァチ',
      'DEC 2026 - JAN 2027',
      'ナイトシティ • PCCOE',
      'OWASP CHAPTER',
      'サイバーカヴァチ',
      'DEC 2026 - JAN 2027',
      'QUESTCON CTF',
      'SECTOR 07 LIVE',
    ];
    lines.forEach((line, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#00F0FF' : '#FCEE0A';
      ctx.fillText(line, 256, 54 + idx * 60);
    });
  }
  return c;
}

export interface OpenerCanvasSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  lensCenterRef: React.MutableRefObject<{ x: number; y: number }>;
  lensTargetRadiusRef: React.MutableRefObject<number>;
  nightMixTargetRef: React.MutableRefObject<number>;
  pushScaleRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isVisible: boolean;
  introStarted?: boolean;
  onReady?: () => void;
  onIntroTime?: (t: number) => void;
}

const OpenerQuad: React.FC<OpenerCanvasSceneProps> = ({
  pointerRef,
  lensCenterRef,
  lensTargetRadiusRef,
  nightMixTargetRef,
  pushScaleRef,
  reducedMotion,
  isVisible,
  introStarted = true,
  onReady,
  onIntroTime,
}) => {
  const { size, gl } = useThree();
  const [dawnTex, nightTex, depthTex, charMaskTex, spineMaskTex, towerMaskTex] = useLoader(
    THREE.TextureLoader,
    [
      './assets/opener/keyart-original-sharp.jpg',
      './assets/opener/keyart-night-neon-sharp.jpg',
      './assets/opener/keyart-depth.png',
      './assets/opener/keyart-character-mask.png',
      './assets/opener/keyart-spine-leds-mask.png',
      './assets/opener/keyart-tower-mask.png',
    ]
  );

  const towerCanvasTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(createTowerScreenCanvas());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, []);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    [dawnTex, nightTex].forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = maxAniso;
      t.needsUpdate = true;
    });
    towerCanvasTex.colorSpace = THREE.SRGBColorSpace;
    towerCanvasTex.generateMipmaps = true;
    towerCanvasTex.minFilter = THREE.LinearMipmapLinearFilter;
    towerCanvasTex.magFilter = THREE.LinearFilter;
    towerCanvasTex.anisotropy = maxAniso;
    towerCanvasTex.needsUpdate = true;
    [depthTex, charMaskTex, spineMaskTex, towerMaskTex].forEach((t) => {
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = maxAniso;
      t.needsUpdate = true;
    });
    if (matRef.current && dawnTex.image) {
      const img = dawnTex.image as HTMLImageElement;
      if (img.width > 0 && img.height > 0) {
        matRef.current.uniforms.uTexSize.value.set(img.width, img.height);
      }
    }
  }, [gl, dawnTex, nightTex, depthTex, charMaskTex, spineMaskTex, towerMaskTex, towerCanvasTex]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const matRef = useRef<THREE.ShaderMaterial>(null);
  const introStartMsRef = useRef<number | null>(null);
  const introElapsedRef = useRef<number>(reducedMotion ? 5.0 : 0.0);
  const fxElapsedRef = useRef<number>(0);
  const smoothLensPos = useRef<{ x: number; y: number }>({
    x: size.width * 0.5,
    y: size.height * 0.45,
  });
  const smoothLensRad = useRef<number>(180);
  const smoothNightMix = useRef<number>(0);
  const lastReportedMilestone = useRef<number>(-1);

  const uniforms = useMemo(
    () => ({
      uDawnMap: { value: dawnTex },
      uNightMap: { value: nightTex },
      uDepthMap: { value: depthTex },
      uCharMask: { value: charMaskTex },
      uSpineMask: { value: spineMaskTex },
      uTowerMask: { value: towerMaskTex },
      uTowerScreenTex: { value: towerCanvasTex },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uTexSize: { value: new THREE.Vector2(2000, 1125) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uLensCenterPx: { value: new THREE.Vector2(size.width * 0.5, size.height * 0.45) },
      uLensRadiusPx: { value: 180 },
      uNightMix: { value: 0 },
      uIntroTime: { value: reducedMotion ? 5.0 : 0.0 },
      uFxTime: { value: 0 },
      uPushScale: { value: pushScaleRef.current },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      uHoverFar: { value: 0.0 },
    }),
    [dawnTex, nightTex, depthTex, charMaskTex, spineMaskTex, towerMaskTex, towerCanvasTex]
  );

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uResolution.value.set(size.width, size.height);
      matRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    }
  }, [size.width, size.height, reducedMotion]);

  useFrame((_, delta) => {
    if (!matRef.current || !isVisible || document.hidden) return;
    const dt = Math.min(delta, 0.1);
    const u = matRef.current.uniforms;

    if (!reducedMotion && introStarted) {
      if (introStartMsRef.current === null) {
        introStartMsRef.current = performance.now();
      }
      const wallElapsed = (performance.now() - introStartMsRef.current) / 1000;
      introElapsedRef.current = wallElapsed;
      fxElapsedRef.current = wallElapsed;
    } else if (reducedMotion) {
      introElapsedRef.current = 5.0;
    }

    if (onIntroTime && Math.floor(introElapsedRef.current * 2) !== lastReportedMilestone.current) {
      lastReportedMilestone.current = Math.floor(introElapsedRef.current * 2);
      onIntroTime(introElapsedRef.current);
    }

    const followSpeed = Math.min(1, dt * 12);
    smoothLensPos.current.x += (lensCenterRef.current.x - smoothLensPos.current.x) * followSpeed;
    smoothLensPos.current.y += (lensCenterRef.current.y - smoothLensPos.current.y) * followSpeed;
    smoothLensRad.current += (lensTargetRadiusRef.current - smoothLensRad.current) * Math.min(1, dt * 7);
    smoothNightMix.current += (nightMixTargetRef.current - smoothNightMix.current) * Math.min(1, dt * 6);

    u.uPointer.value.lerp(
      new THREE.Vector2(pointerRef.current.x, pointerRef.current.y),
      Math.min(1, dt * 7)
    );
    u.uLensCenterPx.value.set(smoothLensPos.current.x, smoothLensPos.current.y);
    u.uLensRadiusPx.value = reducedMotion ? 0 : smoothLensRad.current;
    u.uNightMix.value = smoothNightMix.current;
    u.uIntroTime.value = introElapsedRef.current;
    u.uFxTime.value = fxElapsedRef.current;
    u.uPushScale.value = pushScaleRef.current;

    const hoverFarTarget = pointerRef.current.y < -0.25 && Math.abs(pointerRef.current.x) > 0.25 ? 1.0 : 0.0;
    u.uHoverFar.value += (hoverFarTarget - u.uHoverFar.value) * Math.min(1, dt * 4);
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={OPENER_V3_FRAGMENT_SHADER}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
};

export const OpenerDepthCanvas: React.FC<OpenerCanvasSceneProps> = (props) => {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      dpr={[1, 2]}
      frameloop={props.isVisible ? 'always' : 'demand'}
      gl={{ alpha: false, antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <OpenerQuad {...props} />
    </Canvas>
  );
};
