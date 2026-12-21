import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { EVENTS, type CyberEvent } from '../data/events';
import {
  disposeCityTextureCache,
  getApartmentWindowTexture,
  getEventBillboardTexture,
  getVerticalSignTexture,
} from '../utils/cityTextureGenerator';

export const ZONE_SPACING = 28;
export const TOTAL_ZONES = EVENTS.length;
const HORIZON_COLOR = '#091020';

interface CruiseNightCity3DProps {
  targetZoneIndex: number;
  scrollProgress: number; // 0 .. 1 across the 9 zones
  enteringSlug: string | null;
  fxPaused: boolean;
  isVisible: boolean;
  onSelectLandmark: (slug: string) => void;
  onMetrics?: (metrics: { fps: number; drawCalls: number }) => void;
}

/**
 * Continuous street canyon:
 * - Road width 16, sidewalk curbs, dashed lane markings
 * - Flanking building depth layers (near, mid, far) with procedural emissive window grids
 * - Vertical cyber signage strips + subtle rain & distant traffic light streaks
 */
const StreetCanyon: React.FC<{ fxPaused: boolean; anisotropy: number }> = ({
  fxPaused,
  anisotropy,
}) => {
  const nearRefs = [
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
  ];
  const farRef = useRef<THREE.InstancedMesh>(null);
  const dashRef = useRef<THREE.InstancedMesh>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);

  const aptMaterials = useMemo(
    () =>
      [0, 1, 2, 3].map((v) => {
        const tex = getApartmentWindowTexture(v, anisotropy);
        return new THREE.MeshStandardMaterial({
          map: tex,
          emissiveMap: tex,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.42,
          roughness: 0.8,
          metalness: 0.12,
        });
      }),
    [anisotropy]
  );

  const { nearBuckets, farBuildings, laneDashes, verticalSigns, rainDrops } = useMemo(() => {
    const buckets: Array<Array<{ x: number; y: number; z: number; w: number; h: number; d: number }>> = [
      [],
      [],
      [],
      [],
    ];
    const farList: Array<{ x: number; y: number; z: number; w: number; h: number; d: number }> = [];
    const dashes: Array<{ z: number }> = [];
    const signs: Array<{ x: number; y: number; z: number; rotY: number; variant: number; accent: string }> = [];
    const drops: Array<{ x: number; y: number; z: number; speed: number }> = [];

    const signNeons = ['#00F0FF', '#FF2E88', '#FFEC00', '#0CFF0E', '#C77DFF'];

    for (let i = 0; i < 60; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = 14 - row * 9.5;
      const w = 7 + ((i * 3) % 4) * 1.4;
      const h = 18 + ((i * 11) % 6) * 5.2;
      const d = 8.4;
      // Set buildings cleanly back behind the 8.4-unit sidewalk billboards so nothing clips
      const x = side * (12.4 + w / 2 + ((i * 5) % 3) * 0.6);
      buckets[i % 4].push({ x, y: h / 2, z, w, h, d });

      if (i % 2 === 0 || i % 3 === 0) {
        // Offset vertical cyber signs outward from facade to prevent z-fighting
        const facadeX = x - side * (w / 2 + 0.38);
        signs.push({
          x: facadeX,
          y: 7.2 + (i % 3) * 2.6,
          z: z + (i % 2 === 0 ? 1.5 : -1.5),
          rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2,
          variant: i,
          accent: signNeons[i % signNeons.length],
        });
      }

      const farW = 10 + ((i * 7) % 5) * 2;
      const farH = 34 + ((i * 13) % 7) * 6;
      const farX = side * (27 + ((i * 3) % 4) * 3.5);
      farList.push({ x: farX, y: farH / 2, z: z - 2, w: farW, h: farH, d: 11 });
    }

    for (let z = 18; z >= -268; z -= 6.5) {
      dashes.push({ z });
    }

    for (let r = 0; r < 160; r++) {
      drops.push({
        x: ((r * 37) % 24) - 12,
        y: (r * 13) % 20,
        z: 14 - ((r * 19) % 260),
        speed: 19 + (r % 6) * 3,
      });
    }

    return {
      nearBuckets: buckets,
      farBuildings: farList,
      laneDashes: dashes,
      verticalSigns: signs,
      rainDrops: drops,
    };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    nearBuckets.forEach((bucket, bIdx) => {
      const mesh = nearRefs[bIdx].current;
      if (!mesh) return;
      bucket.forEach((b, idx) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });

    if (farRef.current) {
      farBuildings.forEach((b, idx) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        farRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      farRef.current.instanceMatrix.needsUpdate = true;
    }

    if (dashRef.current) {
      laneDashes.forEach((d, idx) => {
        dummy.position.set(0, 0.02, d.z);
        dummy.scale.set(0.22, 0.02, 2.8);
        dummy.updateMatrix();
        dashRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      dashRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [nearBuckets, farBuildings, laneDashes]);

  const dummyRain = useMemo(() => new THREE.Object3D(), []);
  useFrame((state, delta) => {
    if (fxPaused || !rainRef.current) return;
    const dt = Math.min(delta, 0.05);
    const camZ = state.camera.position.z;
    for (let i = 0; i < rainDrops.length; i++) {
      const drop = rainDrops[i];
      drop.y -= drop.speed * dt;
      if (drop.y < 0) drop.y = 20;
      const relZ = ((drop.z - camZ + 120) % 120) - 105 + camZ;
      dummyRain.position.set(drop.x, drop.y, relZ);
      dummyRain.scale.set(0.025, 0.7, 0.025);
      dummyRain.updateMatrix();
      rainRef.current.setMatrixAt(i, dummyRain.matrix);
    }
    rainRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Road surface: width ~16 (-8 to +8) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -124]}>
        <planeGeometry args={[16, 300]} />
        <meshStandardMaterial color="#060911" roughness={0.22} metalness={0.65} />
      </mesh>

      {/* Road edge lane lines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.3, 0.015, -124]}>
        <planeGeometry args={[0.14, 300]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.3, 0.015, -124]}>
        <planeGeometry args={[0.14, 300]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.45} />
      </mesh>

      {/* Center dashed lane markings */}
      <instancedMesh ref={dashRef} args={[undefined, undefined, laneDashes.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#FCEE0A" transparent opacity={0.75} />
      </instancedMesh>

      {/* Left & Right Sidewalk Curbs */}
      <mesh position={[-9.25, 0.18, -124]}>
        <boxGeometry args={[2.5, 0.36, 300]} />
        <meshStandardMaterial color="#0B1322" roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh position={[9.25, 0.18, -124]}>
        <boxGeometry args={[2.5, 0.36, 300]} />
        <meshStandardMaterial color="#0B1322" roughness={0.75} metalness={0.2} />
      </mesh>

      {/* Flanking near canyon buildings with procedural emissive window grids */}
      {nearBuckets.map((bucket, idx) => (
        <instancedMesh
          key={`near-${idx}`}
          ref={nearRefs[idx]}
          args={[undefined, aptMaterials[idx], bucket.length]}
        >
          <boxGeometry args={[1, 1, 1]} />
        </instancedMesh>
      ))}

      {/* Far background skyline depth layer */}
      <instancedMesh ref={farRef} args={[undefined, undefined, farBuildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#070D19" roughness={0.9} />
      </instancedMesh>

      {/* Grounded vertical cyber signage strips on facades with dark backing */}
      {verticalSigns.map((s, idx) => {
        const tex = getVerticalSignTexture(s.variant, s.accent, anisotropy);
        return (
          <group key={`vsign-${idx}`} position={[s.x, s.y, s.z]} rotation={[0, s.rotY, 0]}>
            <mesh position={[0, 0, -0.06]}>
              <boxGeometry args={[1.55, 5.55, 0.1]} />
              <meshStandardMaterial color="#04070F" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[1.4, 5.4]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* Subtle rain streaks */}
      <instancedMesh ref={rainRef} args={[undefined, undefined, rainDrops.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.28} />
      </instancedMesh>
    </group>
  );
};

/**
 * Grounded street-level stop billboard (01-09) mounted to flanking facade.
 * Zero floating primitives, torus rings, or bare cylinders.
 */
const LANE_STAGGER_X = [-6.2, 0, 6.2] as const;

const GroundedStopBillboard: React.FC<{
  ev: CyberEvent;
  index: number;
  isActive: boolean;
  anisotropy: number;
  onSelect: (slug: string) => void;
}> = React.memo(({ ev, index, isActive, anisotropy, onSelect }) => {
  const z = -index * ZONE_SPACING;
  // Stagger 01-09 district beacons along left, center, and right of the avenue
  const x = LANE_STAGGER_X[index % 3];
  const rotY = x > 1 ? -0.22 : x < -1 ? 0.22 : 0;
  const baseY = x === 0 ? 5.2 : 4.5;
  const tex = useMemo(() => getEventBillboardTexture(ev, anisotropy), [ev, anisotropy]);
  const groupRef = useRef<THREE.Group>(null);
  const faceMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const k = Math.min(1, delta * 8);
    if (groupRef.current) {
      const bob = Math.sin(state.clock.elapsedTime * 1.4 + index * 0.9) * 0.14;
      groupRef.current.position.y = bob;
    }
    if (faceMatRef.current) {
      const targetOpacity = isActive ? 1.0 : 0.84;
      faceMatRef.current.opacity += (targetOpacity - faceMatRef.current.opacity) * k;
    }
    if (lightRef.current) {
      const targetIntensity = isActive ? 14 : 4.5;
      lightRef.current.intensity += (targetIntensity - lightRef.current.intensity) * k;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[x, 0, z]}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(ev.slug);
      }}
    >
      {/* Subtle vertical holographic anchor beam down to wet street */}
      <mesh position={[0, baseY * 0.5, -0.2]}>
        <boxGeometry args={[0.08, baseY, 0.08]} />
        <meshBasicMaterial color={ev.accentHex} transparent opacity={isActive ? 0.55 : 0.22} />
      </mesh>

      {/* Dark border backing frame + offset emissive face (zero z-fighting) */}
      <mesh position={[0, baseY, 0]}>
        <boxGeometry args={[6.4, 3.35, 0.28]} />
        <meshStandardMaterial color="#03060C" roughness={0.55} />
      </mesh>
      <mesh position={[0, baseY, 0.18]}>
        <planeGeometry args={[6.0, 3.0]} />
        <meshBasicMaterial ref={faceMatRef} map={tex} toneMapped={false} transparent opacity={0.86} />
      </mesh>

      <pointLight
        ref={lightRef}
        color={ev.accentHex}
        intensity={4.5}
        distance={18}
        decay={2}
        position={[0, baseY - 0.4, 2.6]}
      />
    </group>
  );
});

/** Distant flying traffic light streaks high in the canyon */
const CanyonTraffic: React.FC<{ fxPaused: boolean }> = ({ fxPaused }) => {
  const streakRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (fxPaused || !streakRef.current) return;
    const t = state.clock.elapsedTime;
    streakRef.current.position.set(
      Math.sin(t * 0.4) * 3.5,
      14.5 + Math.cos(t * 0.9) * 0.4,
      state.camera.position.z - 35 - ((t * 18) % 110)
    );
  });

  return (
    <group ref={streakRef}>
      <mesh>
        <boxGeometry args={[0.9, 0.25, 2.4]} />
        <meshBasicMaterial color="#00F0FF" />
      </mesh>
      <mesh position={[0, 0, 2.6]}>
        <boxGeometry args={[0.25, 0.08, 3.8]} />
        <meshBasicMaterial color="#FF2E88" transparent opacity={0.65} />
      </mesh>
    </group>
  );
};

const CorridorScene: React.FC<CruiseNightCity3DProps> = ({
  targetZoneIndex,
  scrollProgress,
  enteringSlug,
  fxPaused,
  isVisible,
  onSelectLandmark,
  onMetrics,
}) => {
  const { camera, gl, scene } = useThree();
  const anisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const { cameraSpline, lookAtSpline } = useMemo(() => {
    const camPts: THREE.Vector3[] = [];
    const lookPts: THREE.Vector3[] = [];
    for (let i = 0; i < TOTAL_ZONES; i++) {
      const z = -i * ZONE_SPACING;
      const laneX = LANE_STAGGER_X[i % 3];
      // Frame active staggered beacon cleanly above bottom-left HUD card and 01-09 strip
      camPts.push(new THREE.Vector3(-laneX * 0.18, 2.85, z + 15.0));
      lookPts.push(new THREE.Vector3(laneX * 0.62, laneX === 0 ? 4.8 : 4.35, z - 1.5));
    }
    return {
      cameraSpline: new THREE.CatmullRomCurve3(camPts, false, 'catmullrom', 0.35),
      lookAtSpline: new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.35),
    };
  }, []);

  const currentLookAt = useRef(new THREE.Vector3(0, 3.5, -10));
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; yawOffset: number; pitchOffset: number }>({
    active: false,
    startX: 0,
    startY: 0,
    yawOffset: 0,
    pitchOffset: 0,
  });
  const frameCountRef = useRef(0);
  const fpsTimerRef = useRef(performance.now());

  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
      disposeCityTextureCache();
    };
  }, [scene]);

  useEffect(() => {
    const dom = gl.domElement;
    const onDown = (e: PointerEvent) => {
      dragRef.current.active = true;
      dragRef.current.startX = e.clientX;
      dragRef.current.startY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = (e.clientX - dragRef.current.startX) / Math.max(1, window.innerWidth);
      const dy = (e.clientY - dragRef.current.startY) / Math.max(1, window.innerHeight);
      dragRef.current.yawOffset = Math.max(-4.5, Math.min(4.5, -dx * 9));
      dragRef.current.pitchOffset = Math.max(-1.6, Math.min(1.6, -dy * 3.5));
    };
    const onUp = () => {
      dragRef.current.active = false;
    };
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [gl]);

  const tempCam = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (!isVisible || document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const t = Math.max(0, Math.min(1, scrollProgress));

    cameraSpline.getPointAt(t, tempCam);
    lookAtSpline.getPointAt(t, tempLook);

    if (enteringSlug) {
      tempCam.z -= 7.5;
    }
    if (!fxPaused) {
      tempCam.y += Math.sin(state.clock.elapsedTime * 0.9) * 0.05;
    }

    if (!dragRef.current.active) {
      dragRef.current.yawOffset += (0 - dragRef.current.yawOffset) * Math.min(1, dt * 5);
      dragRef.current.pitchOffset += (0 - dragRef.current.pitchOffset) * Math.min(1, dt * 5);
    }
    tempLook.x += dragRef.current.yawOffset;
    tempLook.y += dragRef.current.pitchOffset;

    const damp = Math.min(1, dt * 4.5);
    camera.position.lerp(tempCam, damp);
    currentLookAt.current.lerp(tempLook, damp);
    camera.lookAt(currentLookAt.current);

    if (onMetrics) {
      frameCountRef.current++;
      const now = performance.now();
      if (now - fpsTimerRef.current >= 1000) {
        const fps = Number(((frameCountRef.current * 1000) / (now - fpsTimerRef.current)).toFixed(1));
        onMetrics({ fps, drawCalls: gl.info.render.calls });
        frameCountRef.current = 0;
        fpsTimerRef.current = now;
      }
    }
  });

  return (
    <>
      <color attach="background" args={[HORIZON_COLOR]} />
      <fogExp2 attach="fog" args={[HORIZON_COLOR, 0.0125]} />
      <ambientLight intensity={0.44} color="#8BAAD9" />
      <directionalLight position={[10, 22, 16]} intensity={0.62} color="#00F0FF" />

      <StreetCanyon fxPaused={fxPaused} anisotropy={anisotropy} />

      {EVENTS.map((ev, idx) => (
        <GroundedStopBillboard
          key={ev.slug}
          ev={ev}
          index={idx}
          isActive={idx === targetZoneIndex}
          anisotropy={anisotropy}
          onSelect={onSelectLandmark}
        />
      ))}

      <CanyonTraffic fxPaused={fxPaused} />

      <EffectComposer>
        <Bloom
          mipmapBlur
          intensity={0.26}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.2}
        />
      </EffectComposer>
    </>
  );
};

export const CruiseNightCity3D: React.FC<CruiseNightCity3DProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 54, near: 0.2, far: 320, position: [0, 2.25, 11] }}
      frameloop={props.isVisible ? 'always' : 'demand'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <CorridorScene {...props} />
    </Canvas>
  );
};

export default CruiseNightCity3D;
