"use client";

import {
  ContactShadows,
  Environment,
  Lightformer,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type MutableRefObject, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const MODEL_PATH = "/models/about-student.glb";

export type AboutWorldSceneProps = {
  progressRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  onLoadProgress?: (pct: number, ready: boolean) => void;
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function LoadReporter({
  onLoadProgress,
}: {
  onLoadProgress?: (pct: number, ready: boolean) => void;
}) {
  const { progress, active } = useProgress();

  useEffect(() => {
    onLoadProgress?.(Math.round(progress), !active && progress >= 100);
  }, [progress, active, onLoadProgress]);

  return null;
}

/**
 * The real sculpted student girl — positioned cleanly so she is NEVER covered by text or bubbles.
 */
function StudentCenterpiece({
  progressRef,
  isMobile,
  reducedMotion,
}: {
  progressRef: MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const groupRef = useRef<THREE.Group>(null);
  const smoothP = useRef(0);
  const { pointer } = useThree();

  // Balanced editorial choreography around each open layout
  const xCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.86, 0, 0), // Beat 1: clear right of opening headline
        new THREE.Vector3(-0.88, 0, 0), // Beat 2: clear left of manifesto
        new THREE.Vector3(0.0, 0, 0), // Beat 3: centered between 2x2 floating bubbles
        new THREE.Vector3(0.84, 0, 0), // Beat 4: clear right of open text + role bubbles
        new THREE.Vector3(0.0, 0, 0), // Beat 5: centered softly behind closing choice
      ]),
    [],
  );

  const rotStops = useMemo(
    () => [
      { at: 0.0, y: -0.32 },
      { at: 0.25, y: 0.6 },
      { at: 0.5, y: -0.25 },
      { at: 0.75, y: -0.68 },
      { at: 1.0, y: -0.14 },
    ],
    [],
  );

  const samplePos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [scene]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const k = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);
    smoothP.current = THREE.MathUtils.lerp(
      smoothP.current,
      clamp01(progressRef.current),
      k,
    );

    const p = smoothP.current;
    const t = state.clock.elapsedTime;

    let targetRotY = rotStops[0].y;
    for (let i = 0; i < rotStops.length - 1; i++) {
      const a = rotStops[i];
      const b = rotStops[i + 1];
      if (p >= a.at && p <= b.at) {
        const local = (p - a.at) / (b.at - a.at);
        const eased = local * local * (3 - 2 * local);
        targetRotY = THREE.MathUtils.lerp(a.y, b.y, eased);
        break;
      }
    }

    const pointerYaw = isMobile || reducedMotion ? 0 : pointer.x * 0.14;
    groupRef.current.rotation.y = targetRotY + pointerYaw;

    xCurve.getPoint(p, samplePos);
    const breathY = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.01;
    groupRef.current.position.set(
      isMobile ? 0 : samplePos.x,
      -0.96 + breathY,
      0,
    );

    const scale = isMobile
      ? 0.9 + Math.sin(p * Math.PI) * 0.06
      : 1.04 + Math.sin(p * Math.PI) * 0.08;
    groupRef.current.scale.setScalar(scale);
  });

  return (
    <group ref={groupRef} position={[0.86, -0.96, 0]}>
      <primitive object={scene} position={[0, 0.95, 0]} />
    </group>
  );
}

/**
 * Steadicam rig + softly breathing porcelain -> sage-mist -> warm-ivory gallery backdrop.
 */
function SteadicamAndAtmosphere({
  progressRef,
  velocityRef,
  isMobile,
  reducedMotion,
}: {
  progressRef: MutableRefObject<number>;
  velocityRef: MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const { pointer } = useThree();
  const smoothP = useRef(0);
  const smoothFov = useRef(isMobile ? 42 : 34);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  const camPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.22, 3.12),
        new THREE.Vector3(0.24, 0.3, 3.72),
        new THREE.Vector3(0.0, 0.2, 3.02),
        new THREE.Vector3(-0.18, 0.34, 3.28),
        new THREE.Vector3(0.0, 0.22, 3.25),
      ]),
    [],
  );

  const lookPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0, 0.08, 0),
        new THREE.Vector3(0, 0.16, 0),
        new THREE.Vector3(0, 0.12, 0),
        new THREE.Vector3(0, 0.12, 0),
      ]),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = reducedMotion ? 1 : 1 - Math.exp(-4.0 * dt);
    smoothP.current = THREE.MathUtils.lerp(
      smoothP.current,
      clamp01(progressRef.current),
      k,
    );

    const p = smoothP.current;
    camPath.getPoint(p, camPos);
    lookPath.getPoint(p, lookAt);

    const px = isMobile || reducedMotion ? 0 : pointer.x * 0.12;
    const py = isMobile || reducedMotion ? 0 : pointer.y * 0.08;
    const mobilePullback = isMobile ? 0.65 : 0;

    const cam = state.camera;
    cam.position.set(camPos.x + px, camPos.y + py, camPos.z + mobilePullback);
    cam.lookAt(lookAt);

    if (cam instanceof THREE.PerspectiveCamera && !reducedMotion) {
      const baseFov = isMobile ? 42 : 34;
      const boost = Math.min(Math.abs(velocityRef.current) * 0.85, 2.8);
      smoothFov.current = THREE.MathUtils.lerp(
        smoothFov.current,
        baseFov + boost,
        1 - Math.exp(-6 * dt),
      );
      if (Math.abs(cam.fov - smoothFov.current) > 0.01) {
        cam.fov = smoothFov.current;
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}

export function AboutWorldScene({
  progressRef,
  velocityRef,
  isMobile,
  reducedMotion,
  onLoadProgress,
}: AboutWorldSceneProps) {
  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.4] : [1, 1.75]}
      camera={{ fov: isMobile ? 42 : 34, near: 0.1, far: 30, position: [0, 0.22, 3.12] }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      style={{ width: "100%", height: "100%", display: "block", background: "transparent" }}
    >

      <ambientLight intensity={0.68} color="#fffdf9" />
      <directionalLight
        position={[3.2, 5.4, 4.0]}
        intensity={1.9}
        color="#fff7ec"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-4.2, 2.2, 1.8]}
        intensity={0.56}
        color="#d8ece7"
      />
      <directionalLight
        position={[-1.4, 3.8, -4.5]}
        intensity={1.1}
        color="#eef9f6"
      />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.7}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={1.25}
          position={[-5, 2.5, 3]}
          scale={5}
          color="#d9ece7"
        />
        <Lightformer
          form="circle"
          intensity={1.1}
          position={[5, 1.4, -2]}
          scale={5}
          color="#f7efe3"
        />
      </Environment>

      <LoadReporter onLoadProgress={onLoadProgress} />

      <SteadicamAndAtmosphere
        progressRef={progressRef}
        velocityRef={velocityRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      <Suspense fallback={null}>
        <StudentCenterpiece
          progressRef={progressRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      <ContactShadows
        position={[0, -0.96, 0]}
        opacity={0.3}
        scale={7.2}
        blur={2.45}
        far={2.6}
        color="#24272b"
      />
    </Canvas>
  );
}

useGLTF.preload(MODEL_PATH);
