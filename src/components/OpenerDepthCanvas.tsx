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

const BG_FRAGMENT_SHADER = `
uniform sampler2D uColorMap;
uniform sampler2D uDepthMap;
uniform vec2 uPointer;
uniform float uPushScale;
uniform vec2 uResolution;
uniform vec2 uTexSize;
varying vec2 vUv;

vec2 coverUv(vec2 uv, vec2 planeRes, vec2 texRes, vec2 objPos) {
  float planeAspect = planeRes.x / max(1.0, planeRes.y);
  float texAspect = texRes.x / max(1.0, texRes.y);
  vec2 scale = planeAspect > texAspect
    ? vec2(1.0, texAspect / planeAspect)
    : vec2(planeAspect / texAspect, 1.0);
  return (uv - objPos) * scale + objPos;
}

void main() {
  float planeAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 objPos = vec2(0.5, 0.36);
  vec2 cuv = coverUv(vUv, uResolution, uTexSize, objPos);
  // Push-in 1.10 -> 1.00 centered on David
  cuv = (cuv - objPos) / uPushScale + objPos;
  // On portrait mobile viewports, lower the subject by ~21% so the top title band reads cleanly
  if (planeAspect < 0.85) {
    cuv.y += 0.21;
  }

  vec2 clampedForDepth = clamp(cuv, 0.002, 0.998);
  float depth = texture2D(uDepthMap, clampedForDepth).r;
  // Cap background depth so bg sky/towers stay locked relative to foreground cutout
  float bgDepth = min(depth, 0.55);
  vec2 shift = uPointer * (bgDepth - 0.25) * vec2(0.011, 0.006);
  vec2 finalUv = clamp(cuv - shift, 0.002, 0.998);
  gl_FragColor = texture2D(uColorMap, finalUv);
}
`;

const FG_FRAGMENT_SHADER = `
uniform sampler2D uColorMap;
uniform sampler2D uMaskMap;
uniform vec2 uPointer;
uniform float uPushScale;
uniform vec2 uResolution;
uniform vec2 uTexSize;
varying vec2 vUv;

vec2 coverUv(vec2 uv, vec2 planeRes, vec2 texRes, vec2 objPos) {
  float planeAspect = planeRes.x / max(1.0, planeRes.y);
  float texAspect = texRes.x / max(1.0, texRes.y);
  vec2 scale = planeAspect > texAspect
    ? vec2(1.0, texAspect / planeAspect)
    : vec2(planeAspect / texAspect, 1.0);
  return (uv - objPos) * scale + objPos;
}

void main() {
  float planeAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 objPos = vec2(0.5, 0.36);
  vec2 cuv = coverUv(vUv, uResolution, uTexSize, objPos);
  cuv = (cuv - objPos) / uPushScale + objPos;
  if (planeAspect < 0.85) {
    cuv.y += 0.21;
  }

  // Near-depth foreground shift (~14px max at 1440px)
  vec2 shift = uPointer * 0.65 * vec2(0.011, 0.006);
  vec2 finalUv = cuv - shift;
  if (finalUv.x < 0.0 || finalUv.x > 1.0 || finalUv.y < 0.0 || finalUv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec4 col = texture2D(uColorMap, finalUv);
  float a = texture2D(uMaskMap, finalUv).r;
  gl_FragColor = vec4(col.rgb, a);
}
`;

interface QuadSceneProps {
  layer: 'bg' | 'fg';
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  pushScaleRef: React.MutableRefObject<number>;
  onReady?: () => void;
}

const DepthQuad: React.FC<QuadSceneProps> = ({ layer, pointerRef, pushScaleRef, onReady }) => {
  const { size } = useThree();
  const [colorTex, secondTex] = useLoader(THREE.TextureLoader, [
    layer === 'bg' ? './assets/opener/keyart-bg-nodavid.webp' : './assets/opener/keyart-bg-1920.webp',
    layer === 'bg'
      ? './assets/opener/keyart-depth.png'
      : './assets/opener/keyart-character-mask-clean.png',
  ]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uColorMap: { value: colorTex },
      uDepthMap: { value: secondTex },
      uMaskMap: { value: secondTex },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPushScale: { value: pushScaleRef.current },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uTexSize: { value: new THREE.Vector2(1920, 1080) },
    }),
    [colorTex, secondTex]
  );

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uResolution.value.set(size.width, size.height);
    }
  }, [size.width, size.height]);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    u.uPointer.value.lerp(
      new THREE.Vector2(pointerRef.current.x, pointerRef.current.y),
      Math.min(1, delta * 7)
    );
    u.uPushScale.value = pushScaleRef.current;
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        transparent={layer === 'fg'}
        vertexShader={VERTEX_SHADER}
        fragmentShader={layer === 'bg' ? BG_FRAGMENT_SHADER : FG_FRAGMENT_SHADER}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
};

export const OpenerDepthCanvas: React.FC<{
  layer: 'bg' | 'fg';
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  pushScaleRef: React.MutableRefObject<number>;
  onReady?: () => void;
}> = ({ layer, pointerRef, pushScaleRef, onReady }) => {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <DepthQuad layer={layer} pointerRef={pointerRef} pushScaleRef={pushScaleRef} onReady={onReady} />
    </Canvas>
  );
};
