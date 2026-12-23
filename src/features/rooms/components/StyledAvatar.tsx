"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { type AvatarConfig, DEFAULT_AVATAR } from "./room-settings";

function AvatarVideoBubble({ stream }: { stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.srcObject = stream;
    void el.play().catch(() => {});
    return () => {
      el.srcObject = null;
    };
  }, [stream]);

  return (
    <div className="mb-1.5 h-16 w-16 overflow-hidden rounded-full border-2 border-[#5EEAD4] bg-[#111315] shadow-2xl">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="h-full w-full -scale-x-100 object-cover"
      />
    </div>
  );
}

/**
 * Upgraded articulated stylized humanoid avatar (0 KB external download, 60 FPS):
 * Live customizable skin tone, 4 hair styles (short, curly, long, cap), hair color,
 * jacket color, and pants color.
 */
export function StyledAvatar({
  name,
  color,
  avatar,
  showNameTag = true,
  position,
  rotationY,
  isMoving = false,
  movingRef,
  isSitting = false,
  handRaised = false,
  isSpeaking = false,
  isSelf = false,
  hideBody = false,
  videoStream = null,
  occluded = false,
}: {
  name: string;
  color: string;
  avatar?: Partial<AvatarConfig>;
  showNameTag?: boolean;
  position: [number, number, number];
  rotationY: number;
  isMoving?: boolean;
  movingRef?: React.RefObject<boolean>;
  isSitting?: boolean;
  handRaised?: boolean;
  isSpeaking?: boolean;
  isSelf?: boolean;
  hideBody?: boolean;
  videoStream?: MediaStream | null;
  occluded?: boolean;
}) {
  const skinTone = avatar?.skinTone ?? DEFAULT_AVATAR.skinTone;
  const hairStyle = avatar?.hairStyle ?? DEFAULT_AVATAR.hairStyle;
  const hairColor = avatar?.hairColor ?? DEFAULT_AVATAR.hairColor;
  const jacketColor = avatar?.jacketColor ?? color ?? DEFAULT_AVATAR.jacketColor;
  const pantsColor = avatar?.pantsColor ?? DEFAULT_AVATAR.pantsColor;

  const outerRef = useRef<THREE.Group>(null);
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const targetPosRef = useRef(new THREE.Vector3(position[0], position[1], position[2]));
  const targetRotRef = useRef(rotationY);
  const initializedRef = useRef(false);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    targetPosRef.current.set(position[0], position[1], position[2]);
    targetRotRef.current = rotationY;

    let remoteMoving = false;
    if (outerRef.current && !isSelf) {
      if (!initializedRef.current) {
        outerRef.current.position.copy(targetPosRef.current);
        outerRef.current.rotation.y = targetRotRef.current;
        initializedRef.current = true;
      } else {
        const distToTarget = outerRef.current.position.distanceTo(targetPosRef.current);
        remoteMoving = distToTarget > 0.03;
        const alpha = 1 - Math.exp(-12 * dt);
        outerRef.current.position.lerp(targetPosRef.current, alpha);

        // Shortest-arc yaw interpolation so avatar never spins 350° across ±π
        let diff = targetRotRef.current - outerRef.current.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        outerRef.current.rotation.y += diff * alpha;
      }
    }

    const movingNow = movingRef ? movingRef.current : isSelf ? isMoving : isMoving || remoteMoving;
    const swing = movingNow && !isSitting ? Math.sin(t * 9.5) * 0.52 : 0;
    const breath = Math.sin(t * 2.2) * 0.015;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        isSitting ? -1.45 : swing,
        0.2
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        isSitting ? -1.45 : -swing,
        0.2
      );
    }

    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        isSitting ? -0.35 : -swing * 0.72,
        0.2
      );
    }

    if (rightArmRef.current) {
      const targetArm = handRaised
        ? -2.65 + Math.sin(t * 7.5) * 0.16
        : isSitting
          ? -0.35
          : swing * 0.72;
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        targetArm,
        0.2
      );
    }

    if (torsoRef.current) {
      torsoRef.current.position.y = 0.96 + breath;
    }

    if (headRef.current) {
      headRef.current.rotation.y = isSpeaking ? Math.sin(t * 3.5) * 0.08 : 0;
      headRef.current.position.y = 1.56 + breath * 1.1;
    }

    if (rootRef.current) {
      const targetY = isSitting
        ? -0.24
        : movingNow
          ? Math.abs(Math.sin(t * 9.5)) * 0.045
          : 0;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY,
        0.2
      );
    }
  });

  if (hideBody) return null;

  return (
    <group
      ref={outerRef}
      position={isSelf ? position : undefined}
      rotation={isSelf ? [0, rotationY, 0] : undefined}
    >
      {/* Speaking halo ring on floor */}
      {isSpeaking && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <ringGeometry args={[0.38, 0.52, 32]} />
          <meshBasicMaterial color="#14B8A6" transparent opacity={0.92} />
        </mesh>
      )}

      <group ref={rootRef}>
        {/* Left Leg + Sneaker */}
        <group ref={leftLegRef} position={[-0.125, 0.68, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.072, 0.54, 14]} />
            <meshStandardMaterial color={pantsColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.59, 0.05]} castShadow>
            <boxGeometry args={[0.145, 0.095, 0.24]} />
            <meshStandardMaterial color="#F8F7F4" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.63, 0.05]}>
            <boxGeometry args={[0.15, 0.025, 0.245]} />
            <meshStandardMaterial color="#111315" roughness={0.85} />
          </mesh>
        </group>

        {/* Right Leg + Sneaker */}
        <group ref={rightLegRef} position={[0.125, 0.68, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <cylinderGeometry args={[0.085, 0.072, 0.54, 14]} />
            <meshStandardMaterial color={pantsColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.59, 0.05]} castShadow>
            <boxGeometry args={[0.145, 0.095, 0.24]} />
            <meshStandardMaterial color="#F8F7F4" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.63, 0.05]}>
            <boxGeometry args={[0.15, 0.025, 0.245]} />
            <meshStandardMaterial color="#111315" roughness={0.85} />
          </mesh>
        </group>

        {/* Tailored Pelvis / Belt */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.42, 0.14, 0.26]} />
          <meshStandardMaterial color="#111315" roughness={0.7} />
        </mesh>

        {/* Articulated Upper Body / Jacket */}
        <group ref={torsoRef} position={[0, 0.96, 0]}>
          <mesh position={[0, 0.04, 0.02]} castShadow>
            <boxGeometry args={[0.44, 0.52, 0.24]} />
            <meshStandardMaterial color="#F8F7F4" roughness={0.7} />
          </mesh>
          <mesh position={[-0.14, 0.03, 0]} castShadow>
            <boxGeometry args={[0.2, 0.54, 0.27]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0.14, 0.03, 0]} castShadow>
            <boxGeometry args={[0.2, 0.54, 0.27]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <capsuleGeometry args={[0.115, 0.34, 8, 16]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.11, 0.14, 0.09, 14]} />
            <meshStandardMaterial color="#111315" roughness={0.7} />
          </mesh>
        </group>

        {/* Neck */}
        <mesh position={[0, 1.33, 0]}>
          <cylinderGeometry args={[0.075, 0.085, 0.14, 12]} />
          <meshStandardMaterial color={skinTone} roughness={0.6} />
        </mesh>

        {/* Left Arm + Hand */}
        <group ref={leftArmRef} position={[-0.31, 1.21, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.36, 6, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color={skinTone} roughness={0.6} />
          </mesh>
        </group>

        {/* Right Arm + Hand */}
        <group ref={rightArmRef} position={[0.31, 1.21, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.36, 6, 12]} />
            <meshStandardMaterial color={jacketColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshStandardMaterial color={skinTone} roughness={0.6} />
          </mesh>
        </group>

        {/* Sculpted Head + 4 Selectable Hair Styles */}
        <group ref={headRef} position={[0, 1.56, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.205, 22, 22]} />
            <meshStandardMaterial color={skinTone} roughness={0.55} />
          </mesh>

          {hairStyle === "short" && (
            <>
              <mesh position={[0, 0.09, -0.02]}>
                <sphereGeometry args={[0.212, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={hairColor} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.14, 0.09]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.26, 0.075, 0.15]} />
                <meshStandardMaterial color={hairColor} roughness={0.78} />
              </mesh>
            </>
          )}

          {hairStyle === "curly" && (
            <>
              {[
                [0, 0.19, 0],
                [-0.12, 0.15, 0.04],
                [0.12, 0.15, 0.04],
                [-0.14, 0.12, -0.08],
                [0.14, 0.12, -0.08],
                [0, 0.16, -0.12],
                [0, 0.21, 0.06],
              ].map(([hx, hy, hz], idx) => (
                <mesh key={idx} position={[hx, hy, hz]}>
                  <sphereGeometry args={[0.095, 10, 10]} />
                  <meshStandardMaterial color={hairColor} roughness={0.85} />
                </mesh>
              ))}
            </>
          )}

          {hairStyle === "long" && (
            <>
              <mesh position={[0, 0.09, -0.02]}>
                <sphereGeometry args={[0.215, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[0, -0.08, -0.14]}>
                <boxGeometry args={[0.38, 0.36, 0.14]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
            </>
          )}

          {hairStyle === "cap" && (
            <>
              <mesh position={[0, 0.09, -0.01]}>
                <sphereGeometry args={[0.215, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshStandardMaterial color={jacketColor} roughness={0.55} />
              </mesh>
              {/* Visor brim */}
              <mesh position={[0, 0.09, 0.22]} rotation={[0.08, 0, 0]}>
                <boxGeometry args={[0.28, 0.025, 0.2]} />
                <meshStandardMaterial color="#111315" roughness={0.6} />
              </mesh>
            </>
          )}

          {/* Eyes facing +Z forward */}
          <mesh position={[-0.07, 0.01, 0.18]}>
            <sphereGeometry args={[0.023, 10, 10]} />
            <meshStandardMaterial color="#111315" />
          </mesh>
          <mesh position={[0.07, 0.01, 0.18]}>
            <sphereGeometry args={[0.023, 10, 10]} />
            <meshStandardMaterial color="#111315" />
          </mesh>
        </group>
      </group>

      {/* Floating webcam bubble (when camera is ON) + clean name tag — hidden behind closed walls! */}
      {!isSelf && !occluded && (showNameTag || videoStream) && (
        <Html position={[0, videoStream ? 2.38 : 2.02, 0]} center distanceFactor={9.5}>
          <div className="flex flex-col items-center">
            {videoStream && <AvatarVideoBubble stream={videoStream} />}
            {showNameTag && (
              <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-[#111315]/88 px-2.5 py-0.5 text-[11px] font-bold text-[#F8F7F4] shadow-lg backdrop-blur-sm">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isSpeaking ? "#14B8A6" : jacketColor }}
                />
                <span>{name}</span>
                {handRaised && <span>✋</span>}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
