"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type MutableRefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { StyledAvatar } from "./StyledAvatar";

export type CampusPreviewPreset = "hall" | "boardroom" | "study";
export type DemoNearPrompt = "none" | "bench" | "tv";

const PRESETS: Record<
  CampusPreviewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hall: { pos: [9.8, 7.6, 10.6], target: [0, 0.9, -0.4] },
  boardroom: { pos: [5.4, 4.6, -7.2], target: [0, 1.1, -12.6] },
  study: { pos: [-5.6, 4.4, 5.2], target: [-12.2, 1.0, 0] },
};

const BENCH_SPOTS: Array<{ x: number; z: number; rotY: number }> = [0, 1, 2, 3].map(
  (i) => {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    return {
      x: Math.cos(a) * 3.4,
      z: Math.sin(a) * 3.4,
      rotY: -a + Math.PI / 2,
    };
  },
);

const TV_SPOT = { x: 0, z: -14.8 };

function isWalkable(x: number, z: number): boolean {
  // Keep out of the central Nafoura basin
  if (Math.hypot(x, z) < 2.95) return false;
  // Inside Center Hall
  if (x >= -6.9 && x <= 6.9 && z >= -6.9 && z <= 6.9) return true;
  // Boardroom doorway bridge
  if (x >= -1.2 && x <= 1.2 && z >= -8.5 && z <= -6.8) return true;
  // Inside Boardroom
  if (x >= -4.7 && x <= 4.7 && z >= -15.8 && z <= -8.4) return true;
  // Study Lounge doorway bridge
  if (x >= -8.5 && x <= -6.8 && z >= -1.3 && z <= 1.3) return true;
  // Inside Study Lounge
  if (x >= -15.8 && x <= -8.4 && z >= -3.9 && z <= 3.9) return true;
  return false;
}

/**
 * Animated 3-tier Nafoura fountain mirroring the real Skill Bridge Center Hall.
 */
function MiniNafoura() {
  const rippleA = useRef<THREE.Mesh>(null);
  const rippleB = useRef<THREE.Mesh>(null);
  const rippleC = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const refs = [rippleA, rippleB, rippleC];
    refs.forEach((ref, idx) => {
      const m = ref.current;
      if (!m) return;
      const phase = ((t * 0.42 + idx * 0.333) % 1 + 1) % 1;
      const s = 0.45 + phase * 1.4;
      m.scale.set(s, s, 1);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.55;
    });
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.55, 2.35, 0.48, 48]} />
        <meshStandardMaterial color="#e8e4dc" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.32, 48]} />
        <meshPhysicalMaterial
          color="#0f766e"
          emissive="#0d9488"
          emissiveIntensity={0.28}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={rippleA} position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 0.99, 48]} />
        <meshBasicMaterial color="#99f6e4" transparent opacity={0.45} />
      </mesh>
      <mesh ref={rippleB} position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 0.99, 48]} />
        <meshBasicMaterial color="#99f6e4" transparent opacity={0.45} />
      </mesh>
      <mesh ref={rippleC} position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 0.99, 48]} />
        <meshBasicMaterial color="#99f6e4" transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.32, 0.34, 40]} />
        <meshStandardMaterial color="#dfdad0" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.05, 40]} />
        <meshPhysicalMaterial
          color="#14b8a6"
          emissive="#0f766e"
          emissiveIntensity={0.35}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.42, 0.72, 28]} />
        <meshStandardMaterial color="#1f292e" roughness={0.38} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.66, 0]}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshPhysicalMaterial
          color="#99f6e4"
          emissive="#14b8a6"
          emissiveIntensity={0.95}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>
      {BENCH_SPOTS.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]} rotation={[0, b.rotY, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.12, 0.56]} />
            <meshStandardMaterial color="#b48a5a" roughness={0.62} />
          </mesh>
          <mesh position={[-0.68, 0.21, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.44]} />
            <meshStandardMaterial color="#1c2226" roughness={0.45} metalness={0.3} />
          </mesh>
          <mesh position={[0.68, 0.21, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.44]} />
            <meshStandardMaterial color="#1c2226" roughness={0.45} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Clickable floor + architectural miniature diorama.
 */
function CampusDiorama({
  walkMode,
  onFloorClick,
}: {
  walkMode: boolean;
  onFloorClick: (pt: THREE.Vector3) => void;
}) {
  const handleClick = (e: { stopPropagation: () => void; point: THREE.Vector3 }) => {
    if (!walkMode) return;
    e.stopPropagation();
    onFloorClick(e.point);
  };

  return (
    <group>
      <mesh position={[0, -0.1, 0]} receiveShadow onClick={handleClick}>
        <boxGeometry args={[15, 0.2, 15]} />
        <meshStandardMaterial color="#f1eee7" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.1, -12.5]} receiveShadow onClick={handleClick}>
        <boxGeometry args={[10.5, 0.2, 9]} />
        <meshStandardMaterial color="#e8ecea" roughness={0.58} />
      </mesh>
      <mesh position={[-12.2, -0.1, 0]} receiveShadow onClick={handleClick}>
        <boxGeometry args={[8.5, 0.2, 9]} />
        <meshStandardMaterial color="#efeae1" roughness={0.58} />
      </mesh>

      <mesh position={[-4.5, 1.5, -7.5]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 3.0, 0.2]} />
        <meshPhysicalMaterial color="#cfe0dc" transparent opacity={0.46} roughness={0.1} />
      </mesh>
      <mesh position={[4.5, 1.5, -7.5]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 3.0, 0.2]} />
        <meshPhysicalMaterial color="#cfe0dc" transparent opacity={0.46} roughness={0.1} />
      </mesh>
      <mesh position={[0, 2.75, -7.5]} castShadow>
        <boxGeometry args={[3.2, 0.5, 0.28]} />
        <meshStandardMaterial color="#1f2529" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.55, -16.8]} castShadow receiveShadow>
        <boxGeometry args={[10.5, 3.1, 0.28]} />
        <meshStandardMaterial color="#f5f3ee" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.65, -16.6]}>
        <boxGeometry args={[4.4, 2.2, 0.08]} />
        <meshStandardMaterial
          color="#111315"
          emissive="#0f766e"
          emissiveIntensity={0.45}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0, 0.78, -12.6]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.14, 2.2]} />
        <meshStandardMaterial color="#b48a5a" roughness={0.55} />
      </mesh>
      <mesh position={[-1.9, 0.39, -12.6]} castShadow>
        <boxGeometry args={[0.18, 0.78, 1.5]} />
        <meshStandardMaterial color="#1f2529" roughness={0.45} />
      </mesh>
      <mesh position={[1.9, 0.39, -12.6]} castShadow>
        <boxGeometry args={[0.18, 0.78, 1.5]} />
        <meshStandardMaterial color="#1f2529" roughness={0.45} />
      </mesh>

      <mesh position={[-7.5, 1.5, -4.4]} castShadow>
        <boxGeometry args={[0.2, 3.0, 5.2]} />
        <meshPhysicalMaterial color="#cfe0dc" transparent opacity={0.46} roughness={0.1} />
      </mesh>
      <mesh position={[-7.5, 1.5, 4.4]} castShadow>
        <boxGeometry args={[0.2, 3.0, 5.2]} />
        <meshPhysicalMaterial color="#cfe0dc" transparent opacity={0.46} roughness={0.1} />
      </mesh>
      <mesh position={[-7.5, 2.75, 0]} castShadow>
        <boxGeometry args={[0.28, 0.5, 3.4]} />
        <meshStandardMaterial color="#1f2529" roughness={0.4} metalness={0.35} />
      </mesh>
      <mesh position={[-12.2, 0.76, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.65, 1.65, 0.12, 32]} />
        <meshStandardMaterial color="#b48a5a" roughness={0.55} />
      </mesh>
      <mesh position={[-12.2, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.45, 0.76, 20]} />
        <meshStandardMaterial color="#1f2529" roughness={0.45} />
      </mesh>

      {[
        [-5.6, -5.6],
        [5.6, -5.6],
        [-5.6, 5.6],
        [5.6, 5.6],
      ].map(([x, z]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.42, 0.7, 20]} />
            <meshStandardMaterial color="#d8d3c9" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.0, 0]} castShadow>
            <sphereGeometry args={[0.58, 16, 16]} />
            <meshStandardMaterial color="#3c7a6e" roughness={0.82} />
          </mesh>
        </group>
      ))}

      <MiniNafoura />

      {/* Friendly ambient peers */}
      <StyledAvatar
        name="Amira"
        color="#0F766E"
        avatar={{ jacketColor: "#0F766E", hairStyle: "long", hairColor: "#221a16" }}
        showNameTag={false}
        position={[3.9, 0, 1.8]}
        rotationY={-2.1}
        isSpeaking
      />
      <StyledAvatar
        name="Salma"
        color="#146C65"
        avatar={{ jacketColor: "#146C65", hairStyle: "curly", hairColor: "#2d1e15" }}
        showNameTag={false}
        position={[-1.4, 0, -14.2]}
        rotationY={0.2}
        isSitting
      />
      <StyledAvatar
        name="Karim"
        color="#334155"
        avatar={{ jacketColor: "#334155", hairStyle: "short", hairColor: "#241b15" }}
        showNameTag={false}
        position={[-11.2, 0, 2.2]}
        rotationY={-0.6}
        handRaised
      />
    </group>
  );
}

/**
 * Playable AZERTY (ZQSD + Arrows to walk, A to raise hand, E to sit) demo avatar.
 */
function PlayableDemoAvatar({
  walkMode,
  handRaised,
  isSitting,
  targetPointRef,
  mobileMoveRef,
  onNearPromptChange,
  onSitToggle,
}: {
  walkMode: boolean;
  handRaised: boolean;
  isSitting: boolean;
  targetPointRef: MutableRefObject<THREE.Vector3 | null>;
  mobileMoveRef: MutableRefObject<{ x: number; y: number }>;
  onNearPromptChange: (prompt: DemoNearPrompt) => void;
  onSitToggle: () => void;
}) {
  const playerGroupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 4.8));
  const rotYRef = useRef(Math.PI);
  const movingRef = useRef(false);
  const keysRef = useRef<Record<string, boolean>>({});
  const lastPromptRef = useRef<DemoNearPrompt>("none");
  const { camera } = useThree();
  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!walkMode) {
      keysRef.current = {};
      movingRef.current = false;
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
      }
      keysRef.current[k] = true;
      if (k === "e") {
        onSitToggle();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [walkMode, onSitToggle]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = posRef.current;

    if (walkMode && !isSitting) {
      const k = keysRef.current;
      // AZERTY defaults: Z forward, S back, Q left, D right (+ Arrow keys)
      const fwd = (k["z"] || k["arrowup"] ? 1 : 0) - (k["s"] || k["arrowdown"] ? 1 : 0);
      const strafe = (k["d"] || k["arrowright"] ? 1 : 0) - (k["q"] || k["arrowleft"] ? 1 : 0);
      const mob = mobileMoveRef.current;
      const hasMob = Math.hypot(mob.x, mob.y) > 0.08;

      let dx = 0;
      let dz = 0;
      const speed = 4.4;

      if (fwd !== 0 || strafe !== 0) {
        targetPointRef.current = null;
        dx = strafe;
        dz = -fwd;
        const len = Math.hypot(dx, dz);
        dx = (dx / len) * speed * dt;
        dz = (dz / len) * speed * dt;
      } else if (hasMob) {
        targetPointRef.current = null;
        dx = mob.x * speed * dt;
        dz = mob.y * speed * dt;
      } else if (targetPointRef.current) {
        const tgt = targetPointRef.current;
        const tx = tgt.x - p.x;
        const tz = tgt.z - p.z;
        const dist = Math.hypot(tx, tz);
        if (dist > 0.2) {
          dx = (tx / dist) * speed * dt;
          dz = (tz / dist) * speed * dt;
        } else {
          targetPointRef.current = null;
        }
      }

      if (dx !== 0 || dz !== 0) {
        movingRef.current = true;
        const nx = p.x + dx;
        const nz = p.z + dz;
        if (isWalkable(nx, nz)) {
          p.set(nx, 0, nz);
        } else if (isWalkable(nx, p.z)) {
          p.set(nx, 0, p.z);
        } else if (isWalkable(p.x, nz)) {
          p.set(p.x, 0, nz);
        } else {
          targetPointRef.current = null;
        }
        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - rotYRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rotYRef.current += diff * Math.min(1, dt * 10);
      } else {
        movingRef.current = false;
      }
    } else {
      movingRef.current = false;
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(p.x, isSitting ? -0.18 : 0, p.z);
      playerGroupRef.current.rotation.y = rotYRef.current;
    }

    // Proximity prompts
    if (walkMode) {
      let nextPrompt: DemoNearPrompt = "none";
      const nearBench = BENCH_SPOTS.some((b) => Math.hypot(p.x - b.x, p.z - b.z) < 2.0);
      const nearTv = Math.hypot(p.x - TV_SPOT.x, p.z - TV_SPOT.z) < 2.8;
      if (nearTv) nextPrompt = "tv";
      else if (nearBench || isSitting) nextPrompt = "bench";

      if (nextPrompt !== lastPromptRef.current) {
        lastPromptRef.current = nextPrompt;
        onNearPromptChange(nextPrompt);
      }

      // Smooth trailing third-person camera behind player
      desiredCam.set(p.x + 2.8, 3.85, p.z + 5.6);
      lookTarget.set(p.x, 1.0, p.z - 0.5);
      camera.position.lerp(desiredCam, Math.min(1, dt * 4.5));
      camera.lookAt(lookTarget);
    }
  });

  return (
    <group ref={playerGroupRef} position={[0, 0, 4.8]} rotation={[0, Math.PI, 0]}>
      <StyledAvatar
        name="You"
        color="#0F766E"
        avatar={{ jacketColor: "#0F766E", hairStyle: "short", hairColor: "#1f1916" }}
        showNameTag={walkMode}
        position={[0, 0, 0]}
        rotationY={0}
        movingRef={movingRef}
        isSitting={isSitting}
        handRaised={handRaised}
        isSelf
      />
    </group>
  );
}

function CameraPresetRig({
  preset,
  enabled,
  controlsRef,
}: {
  preset: CampusPreviewPreset;
  enabled: boolean;
  controlsRef: React.RefObject<React.ComponentRef<typeof OrbitControls> | null>;
}) {
  const goalPos = useMemo(() => new THREE.Vector3(), []);
  const goalTarget = useMemo(() => new THREE.Vector3(), []);
  const gliding = useRef(true);
  const lastPreset = useRef<CampusPreviewPreset>(preset);

  useEffect(() => {
    if (lastPreset.current !== preset) {
      lastPreset.current = preset;
      gliding.current = true;
    }
  }, [preset]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const stopGlide = () => {
      gliding.current = false;
    };
    controls.addEventListener("start", stopGlide);
    return () => controls.removeEventListener("start", stopGlide);
  }, [controlsRef]);

  useFrame((state, delta) => {
    if (!enabled || !gliding.current) return;
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-4.5 * dt);
    const cfg = PRESETS[preset];
    goalPos.set(...cfg.pos);
    goalTarget.set(...cfg.target);

    state.camera.position.lerp(goalPos, k);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.lerp(goalTarget, k);
      controls.update();
    }

    if (state.camera.position.distanceTo(goalPos) < 0.04) {
      gliding.current = false;
    }
  });

  return null;
}

export function CampusPreviewCanvas({
  preset,
  walkMode,
  handRaised,
  isSitting,
  mobileMoveRef,
  onNearPromptChange,
  onSitToggle,
}: {
  preset: CampusPreviewPreset;
  walkMode: boolean;
  handRaised: boolean;
  isSitting: boolean;
  mobileMoveRef: MutableRefObject<{ x: number; y: number }>;
  onNearPromptChange: (prompt: DemoNearPrompt) => void;
  onSitToggle: () => void;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const targetPointRef = useRef<THREE.Vector3 | null>(null);

  const handleFloorClick = (pt: THREE.Vector3) => {
    if (isWalkable(pt.x, pt.z)) {
      targetPointRef.current = pt.clone();
    }
  };

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 38, near: 0.2, far: 90, position: PRESETS.hall.pos }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <color attach="background" args={["#EEF2F0"]} />
      <fog attach="fog" args={["#EEF2F0", 24, 52]} />

      <ambientLight intensity={0.72} color="#fffcf6" />
      <directionalLight
        position={[12, 18, 10]}
        intensity={1.65}
        color="#fff6e9"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-10, 8, -8]} intensity={0.55} color="#cfe4de" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={1.1}
          position={[-14, 6, 8]}
          scale={10}
          color="#d9ece7"
        />
      </Environment>

      <CampusDiorama walkMode={walkMode} onFloorClick={handleFloorClick} />

      <PlayableDemoAvatar
        walkMode={walkMode}
        handRaised={handRaised}
        isSitting={isSitting}
        targetPointRef={targetPointRef}
        mobileMoveRef={mobileMoveRef}
        onNearPromptChange={onNearPromptChange}
        onSitToggle={onSitToggle}
      />

      {!walkMode && (
        <>
          <OrbitControls
            ref={controlsRef}
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.45}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 5}
            target={PRESETS.hall.target}
          />
          <CameraPresetRig preset={preset} enabled={!walkMode} controlsRef={controlsRef} />
        </>
      )}

      <ContactShadows
        position={[0, -0.21, -2]}
        opacity={0.22}
        scale={38}
        blur={2.2}
        far={8}
        color="#1f2529"
      />
    </Canvas>
  );
}
