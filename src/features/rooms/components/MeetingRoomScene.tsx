"use client";

import { ContactShadows, Environment } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  BOARDROOM_HALF_X,
  CAMPUS_CHAIRS,
  CAMPUS_DOORS,
  CAMPUS_KIOSKS,
  CAMPUS_TVS,
  type ChairSeat,
  type DoorDef,
  getRoomAtPosition,
  HALL_HALF,
  type KioskDef,
  REGION_BOUNDS,
  ROOM_BUTTONS,
  ROOM_HALF_SPAN,
  ROOM_OUTER,
  type RoomButtonDef,
  type RoomId,
  resolveCampusCollision,
  type TvScreenDef,
} from "./campus-layout";
import { type AvatarConfig, type RoomSettings } from "./room-settings";
import { StyledAvatar } from "./StyledAvatar";
import {
  createAsphaltTexture,
  createAtriumTileTexture,
  createKioskTexture,
  createOakFloorTexture,
  createRoomCodeBoardTexture,
  createRoomSignTexture,
  createStreetBackdropTexture,
} from "./textures";

export type CameraMode = "third" | "first";

export type RemotePeerState = {
  id: string;
  name: string;
  color: string;
  avatar?: Partial<AvatarConfig>;
  position: [number, number, number];
  rotationY: number;
  isSitting?: boolean;
  handRaised?: boolean;
  isSpeaking?: boolean;
};

export type NearbyInteraction =
  | { type: "stand"; label: string }
  | { type: "chair"; chair: ChairSeat; label: string }
  | { type: "door"; doorId: RoomId; label: string }
  | { type: "tv"; roomId: RoomId; label: string }
  | { type: "button"; roomId: RoomId; label: string }
  | { type: "hub"; label: string }
  | { type: "room_code"; label: string }
  | null;

export { type ChairSeat, type RoomId };

function RoomPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.22, 0.6, 14]} />
        <meshStandardMaterial color="#E5E1D8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#0F766E" roughness={0.72} />
      </mesh>
      <mesh position={[0.18, 1.22, 0.1]} castShadow>
        <dodecahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#148078" roughness={0.72} />
      </mesh>
    </group>
  );
}

/**
 * Upgraded Architectural Tiered Nafoura (Water Fountain) for the 18m × 18m Center Hall.
 * Features:
 * - Stepped terrazzo plinth + emerald ceramic band + warm recessed LED rim glow
 * - 4 curved timber bench segments with 4 greenery planter pockets between them
 * - 3-tier water basin + 8 animated arching rim jets + dual concentric ripple rings
 */
function NafouraFountain({ enableLight }: { enableLight: boolean }) {
  const waterRef = useRef<THREE.Mesh>(null);
  const jetRef = useRef<THREE.Group>(null);
  const ripple1Ref = useRef<THREE.Mesh>(null);
  const ripple2Ref = useRef<THREE.Mesh>(null);
  const arcJetsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (waterRef.current) {
      waterRef.current.position.y = 0.62 + Math.sin(t * 2.1) * 0.008;
    }
    if (jetRef.current) {
      jetRef.current.scale.y = 0.92 + Math.sin(t * 4.8) * 0.1;
    }
    if (ripple1Ref.current) {
      const p1 = (t * 0.34) % 1;
      const s1 = 0.55 + p1 * 1.45;
      ripple1Ref.current.scale.set(s1, s1, 1);
      (ripple1Ref.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.5 * (1 - p1));
    }
    if (ripple2Ref.current) {
      const p2 = ((t * 0.34) + 0.5) % 1;
      const s2 = 0.55 + p2 * 1.45;
      ripple2Ref.current.scale.set(s2, s2, 1);
      (ripple2Ref.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.45 * (1 - p2));
    }
    if (arcJetsRef.current) {
      arcJetsRef.current.rotation.y = Math.sin(t * 0.4) * 0.04;
      arcJetsRef.current.scale.y = 0.95 + Math.sin(t * 3.8) * 0.06;
    }
  });

  const rimAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
  const benchAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
  const planterAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

  return (
    <group position={[0, 0, 0]}>
      {/* Stepped outer terrazzo platform */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.32, 3.42, 0.16, 48]} />
        <meshStandardMaterial color="#DFDCD3" roughness={0.62} />
      </mesh>
      {/* Charcoal architectural plinth */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.98, 3.06, 0.38, 48]} />
        <meshStandardMaterial color="#1F2429" roughness={0.62} />
      </mesh>
      {/* Emerald ceramic accent band */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[3.01, 3.01, 0.085, 48]} />
        <meshStandardMaterial color="#0F766E" roughness={0.32} metalness={0.2} />
      </mesh>
      {/* Glowing LED rim under basin lip */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.47, 0]}>
        <torusGeometry args={[3.03, 0.032, 10, 56]} />
        <meshStandardMaterial color="#5EEAD4" emissive="#14B8A6" emissiveIntensity={1.35} />
      </mesh>

      {/* 4 Curved Timber Bench Segments */}
      {benchAngles.map((ang, i) => (
        <mesh
          key={`bench-${i}`}
          position={[0, 0.5, 0]}
          rotation={[Math.PI / 2, 0, ang - 0.55]}
          castShadow
          receiveShadow
        >
          <torusGeometry args={[3.16, 0.17, 10, 20, 1.1]} />
          <meshStandardMaterial color="#8B6B4D" roughness={0.5} />
        </mesh>
      ))}

      {/* 4 Corner Greenery Planter Pockets between benches */}
      {planterAngles.map((ang, i) => {
        const px = Math.cos(ang) * 3.12;
        const pz = Math.sin(ang) * 3.12;
        return (
          <group key={`planter-${i}`} position={[px, 0.25, pz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.24, 0.46, 12]} />
              <meshStandardMaterial color="#111315" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.36, 0]} castShadow>
              <dodecahedronGeometry args={[0.3, 0]} />
              <meshStandardMaterial color="#0F766E" roughness={0.72} />
            </mesh>
            <mesh position={[0.1, 0.56, 0.08]}>
              <dodecahedronGeometry args={[0.18, 0]} />
              <meshStandardMaterial color="#148078" roughness={0.72} />
            </mesh>
          </group>
        );
      })}

      {/* Main lower water pool basin */}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.56, 2.62, 0.54, 44]} />
        <meshStandardMaterial color="#E5E1D8" roughness={0.5} />
      </mesh>
      <mesh ref={waterRef} position={[0, 0.62, 0]} receiveShadow>
        <cylinderGeometry args={[2.36, 2.36, 0.18, 44]} />
        <meshStandardMaterial
          color="#2EA39A"
          emissive="#0F766E"
          emissiveIntensity={0.26}
          roughness={0.07}
          metalness={0.28}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Dual concentric animated ripple rings */}
      <mesh ref={ripple1Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.72, 0]}>
        <ringGeometry args={[1.02, 1.08, 44]} />
        <meshBasicMaterial color="#CCFBF1" transparent opacity={0.48} />
      </mesh>
      <mesh ref={ripple2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.725, 0]}>
        <ringGeometry args={[1.02, 1.08, 44]} />
        <meshBasicMaterial color="#99F6E4" transparent opacity={0.42} />
      </mesh>

      {/* 8 Animated Arching Rim Water Jets */}
      <group ref={arcJetsRef}>
        {rimAngles.map((ang, i) => (
          <group key={`jet-${i}`} rotation={[0, ang, 0]}>
            <mesh position={[1.45, 0.94, 0]} rotation={[Math.PI / 2, 0, 0.25]}>
              <torusGeometry args={[0.78, 0.026, 8, 20, Math.PI * 0.68]} />
              <meshStandardMaterial
                color="#CCFBF1"
                emissive="#99F6E4"
                emissiveIntensity={0.55}
                transparent
                opacity={0.62}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Mid-tier emerald tiled column & stone bowl */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.78, 0.72, 28]} />
        <meshStandardMaterial color="#0F766E" roughness={0.3} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.28, 0]} castShadow>
        <cylinderGeometry args={[1.18, 0.72, 0.18, 32]} />
        <meshStandardMaterial color="#F8F7F4" roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[1.02, 1.02, 0.05, 32]} />
        <meshStandardMaterial
          color="#2EA39A"
          emissive="#14B8A6"
          emissiveIntensity={0.32}
          roughness={0.08}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Upper bronze-charcoal nozzle & animated vertical plume */}
      <mesh position={[0, 1.54, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.28, 0.34, 18]} />
        <meshStandardMaterial color="#1F2429" metalness={0.65} roughness={0.3} />
      </mesh>
      <group ref={jetRef} position={[0, 1.66, 0]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.055, 0.12, 0.84, 14]} />
          <meshStandardMaterial
            color="#CCFBF1"
            emissive="#99F6E4"
            emissiveIntensity={0.65}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial
            color="#E6FFFA"
            emissive="#CCFBF1"
            emissiveIntensity={0.6}
            transparent
            opacity={0.68}
          />
        </mesh>
      </group>

      {enableLight && (
        <pointLight position={[0, 1.85, 0]} color="#99F6E4" intensity={1.8} distance={7.5} />
      )}
    </group>
  );
}

/**
 * Big non-opening Main Entrance glass double door on the South wall (z = +HALL_HALF)
 * looking out onto a sunlit 3D city street diorama + skyline backdrop.
 */
function MainEntranceStreet() {
  const streetTex = useMemo(() => createStreetBackdropTexture(), []);
  const asphaltTex = useMemo(() => createAsphaltTexture(), []);
  const entranceSign = useMemo(
    () => createRoomSignTexture("SKILL BRIDGE", "MAIN ENTRANCE · CAMPUS", "neutral"),
    []
  );

  useEffect(() => {
    return () => {
      streetTex.dispose();
      asphaltTex.dispose();
      entranceSign.dispose();
    };
  }, [streetTex, asphaltTex, entranceSign]);

  return (
    <group>
      {/* Sealed South Wall flank panels around the big 6.6m entrance door */}
      <mesh position={[-6.15, 2.7, HALL_HALF]} receiveShadow>
        <boxGeometry args={[5.7, 5.4, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      <mesh position={[6.15, 2.7, HALL_HALF]} receiveShadow>
        <boxGeometry args={[5.7, 5.4, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      {/* Header above entrance glass door */}
      <mesh position={[0, 4.7, HALL_HALF]}>
        <boxGeometry args={[6.6, 1.4, 0.24]} />
        <meshStandardMaterial color="#111315" roughness={0.65} />
      </mesh>

      {/* Entrance Sign facing inward toward the hall */}
      <mesh position={[0, 4.62, HALL_HALF - 0.14]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3.2, 0.8]} />
        <meshBasicMaterial map={entranceSign} />
      </mesh>

      {/* Big Double Glass Entrance Door (PERMANENTLY CLOSED — steel mullions + push bars) */}
      <group position={[0, 0, HALL_HALF]}>
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[6.56, 4.0, 0.08]} />
          <meshStandardMaterial
            color="#DCECEF"
            transparent
            opacity={0.28}
            roughness={0.08}
            metalness={0.12}
          />
        </mesh>
        {/* Vertical charcoal frame mullions */}
        {[-3.25, -1.65, 0, 1.65, 3.25].map((mx) => (
          <mesh key={mx} position={[mx, 2.0, 0]} castShadow>
            <boxGeometry args={[0.14, 4.0, 0.22]} />
            <meshStandardMaterial color="#111315" metalness={0.55} roughness={0.35} />
          </mesh>
        ))}
        {/* Horizontal transom bar & push bars */}
        <mesh position={[0, 3.1, 0]}>
          <boxGeometry args={[6.6, 0.12, 0.2]} />
          <meshStandardMaterial color="#111315" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[-0.72, 1.15, -0.1]}>
          <boxGeometry args={[1.05, 0.06, 0.06]} />
          <meshStandardMaterial color="#E5E1D8" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.72, 1.15, -0.1]}>
          <boxGeometry args={[1.05, 0.06, 0.06]} />
          <meshStandardMaterial color="#E5E1D8" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>

      {/* Outside Street Diorama (purely visual behind z = +HALL_HALF) */}
      {/* Concrete sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, HALL_HALF + 1.9]}>
        <planeGeometry args={[28, 3.8]} />
        <meshStandardMaterial color="#D9D5CC" roughness={0.9} />
      </mesh>
      {/* Curb */}
      <mesh position={[0, 0.03, HALL_HALF + 3.8]}>
        <boxGeometry args={[28, 0.12, 0.26]} />
        <meshStandardMaterial color="#B8B3AA" roughness={0.85} />
      </mesh>
      {/* Asphalt road with dashed center lane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, HALL_HALF + 7.4]}>
        <planeGeometry args={[32, 7.0]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.88} />
      </mesh>
      {/* Stylized street trees & lamps along the sidewalk */}
      {[-4.2, 4.2].map((tx) => (
        <group key={tx} position={[tx, 0, HALL_HALF + 2.9]}>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.14, 0.18, 2.3, 10]} />
            <meshStandardMaterial color="#5B4634" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.85, 0]}>
            <dodecahedronGeometry args={[1.05, 0]} />
            <meshStandardMaterial color="#1E6F5C" roughness={0.78} />
          </mesh>
        </group>
      ))}
      {[-2.2, 2.2].map((lx) => (
        <group key={lx} position={[lx, 0, HALL_HALF + 3.25]}>
          <mesh position={[0, 2.1, 0]}>
            <cylinderGeometry args={[0.045, 0.06, 4.2, 8]} />
            <meshStandardMaterial color="#1F2429" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 4.25, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#FDE68A"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}
      {/* Sunlit City Street Panorama Billboard */}
      <mesh position={[0, 4.2, HALL_HALF + 12.2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[30, 11.2]} />
        <meshBasicMaterial map={streetTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Interactive Center Hall Kiosk (Room Hub / Live Room Code Board)
 */
function CampusKiosk({
  kiosk,
  roomCode,
  participantCount,
}: {
  kiosk: KioskDef;
  roomCode: string;
  participantCount: number;
}) {
  const tex = useMemo(() => {
    if (kiosk.id === "room_hub") {
      return createKioskTexture(
        "Live Campus Directory",
        "Room Hub",
        [
          "• Create a new meeting room",
          "• Join by room code",
          "• Jump to active study calls",
          "• Copy shareable invite link",
        ],
        "INTERACT TO OPEN HUB",
        "#0F766E"
      );
    }
    return createRoomCodeBoardTexture(roomCode, participantCount);
  }, [kiosk.id, participantCount, roomCode]);

  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={kiosk.position} rotation={[0, kiosk.rotationY, 0]}>
      {/* Base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.16, 0.62]} />
        <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Stand body */}
      <mesh position={[0, 1.28, 0]} castShadow>
        <boxGeometry args={[1.08, 2.26, 0.18]} />
        <meshStandardMaterial color="#1B1F23" roughness={0.42} metalness={0.35} />
      </mesh>
      {/* Glowing emerald side trim */}
      <mesh position={[0, 2.43, 0]}>
        <boxGeometry args={[1.1, 0.04, 0.2]} />
        <meshStandardMaterial color="#5EEAD4" emissive="#14B8A6" emissiveIntensity={1.1} />
      </mesh>
      {/* Screen face (bumped forward to prevent mobile 16-bit depth-buffer z-fighting) */}
      <mesh position={[0, 1.44, 0.115]}>
        <planeGeometry args={[0.92, 1.16]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Red physical push-button panel mounted beside each room's TV.
 * Closes & locks the room door (`IN SESSION · LOCKED`) or re-opens it.
 */
function DoorLockButton({
  def,
  isLocked,
  onToggle,
}: {
  def: RoomButtonDef;
  isLocked: boolean;
  onToggle: (roomId: RoomId) => void;
}) {
  return (
    <group
      position={def.position}
      rotation={[0, def.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(def.roomId);
      }}
    >
      {/* Housing box */}
      <mesh castShadow>
        <boxGeometry args={[0.48, 0.62, 0.09]} />
        <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Glowing status LED strip */}
      <mesh position={[0, 0.21, 0.05]}>
        <boxGeometry args={[0.28, 0.045, 0.02]} />
        <meshStandardMaterial
          color={isLocked ? "#EF4444" : "#10B981"}
          emissive={isLocked ? "#EF4444" : "#10B981"}
          emissiveIntensity={1.6}
        />
      </mesh>
      {/* Tactile round button */}
      <mesh position={[0, -0.05, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.14, 0.07, 22]} />
        <meshStandardMaterial
          color={isLocked ? "#B91C1C" : "#EF4444"}
          emissive={isLocked ? "#EF4444" : "#991B1B"}
          emissiveIntensity={isLocked ? 1.15 : 0.4}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

function MeetingChair({
  seat,
  occupied,
  highlighted,
  onSelect,
}: {
  seat: ChairSeat;
  occupied: boolean;
  highlighted: boolean;
  onSelect: (seat: ChairSeat) => void;
}) {
  const isStool = seat.roomId === "hall";
  return (
    <group
      position={seat.position}
      rotation={[0, seat.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(seat);
      }}
    >
      <mesh position={[0, isStool ? 0.34 : 0.24, 0]}>
        <cylinderGeometry args={[0.038, 0.038, isStool ? 0.68 : 0.48, 10]} />
        <meshStandardMaterial color="#2a2d31" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.29, 0.31, 0.045, 10]} />
        <meshStandardMaterial color="#2a2d31" metalness={0.55} roughness={0.38} />
      </mesh>
      {isStool ? (
        <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.08, 18]} />
          <meshStandardMaterial
            color={occupied ? "#0F766E" : highlighted ? "#14B8A6" : "#1F2429"}
            roughness={0.65}
          />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.085, 0.56]} />
            <meshStandardMaterial
              color={occupied ? "#0F766E" : highlighted ? "#14B8A6" : "#1F2429"}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[0, 0.84, -0.24]} castShadow>
            <boxGeometry args={[0.54, 0.62, 0.065]} />
            <meshStandardMaterial
              color={occupied ? "#0F766E" : highlighted ? "#14B8A6" : "#1F2429"}
              roughness={0.68}
            />
          </mesh>
          <mesh position={[-0.27, 0.64, -0.02]}>
            <boxGeometry args={[0.04, 0.04, 0.34]} />
            <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0.27, 0.64, -0.02]}>
            <boxGeometry args={[0.04, 0.04, 0.34]} />
            <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.4} />
          </mesh>
        </>
      )}
    </group>
  );
}

function SlidingDoor({
  door,
  isOpen,
  isLocked,
  occupants,
}: {
  door: DoorDef;
  isOpen: boolean;
  isLocked: boolean;
  occupants: number;
}) {
  const leafRef = useRef<THREE.Group>(null);
  const subtitle = isLocked
    ? `LOCKED · ${occupants}/${door.capacity} IN ROOM`
    : occupants > 0
      ? `OPEN · ${occupants}/${door.capacity} IN ROOM`
      : `AVAILABLE · ${door.capacity} SEATS`;

  const signTex = useMemo(
    () =>
      createRoomSignTexture(
        door.label.toUpperCase(),
        subtitle,
        isLocked ? "locked" : "open"
      ),
    [door.label, subtitle, isLocked]
  );

  useEffect(() => () => signTex.dispose(), [signTex]);

  useFrame(() => {
    if (!leafRef.current) return;
    const targetX = isOpen ? door.width * 0.92 : 0;
    leafRef.current.position.x = THREE.MathUtils.lerp(
      leafRef.current.position.x,
      targetX,
      0.12
    );
  });

  return (
    <group position={door.center} rotation={[0, door.rotationY, 0]}>
      {/* Frame */}
      <mesh position={[-door.width / 2 - 0.09, 1.4, 0]} castShadow>
        <boxGeometry args={[0.18, 2.8, 0.3]} />
        <meshStandardMaterial color="#111315" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[door.width / 2 + 0.09, 1.4, 0]} castShadow>
        <boxGeometry args={[0.18, 2.8, 0.3]} />
        <meshStandardMaterial color="#111315" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.88, 0]} castShadow>
        <boxGeometry args={[door.width + 0.36, 0.16, 0.3]} />
        <meshStandardMaterial color="#111315" metalness={0.45} roughness={0.4} />
      </mesh>

      {/* Live occupancy & lock plaque facing Center Hall */}
      <mesh position={[0, 3.42, 0.16]}>
        <planeGeometry args={[2.2, 0.62]} />
        <meshBasicMaterial map={signTex} />
      </mesh>

      {/* Sliding glass leaf */}
      <group ref={leafRef}>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[door.width - 0.04, 2.76, 0.06]} />
          <meshStandardMaterial
            color={isLocked ? "#FECACA" : isOpen ? "#B9DFDC" : "#CFE5E3"}
            transparent
            opacity={isLocked ? 0.56 : 0.4}
            roughness={0.1}
            metalness={0.15}
          />
        </mesh>
        <mesh position={[0, 1.32, 0.036]}>
          <boxGeometry args={[door.width - 0.1, 0.085, 0.015]} />
          <meshStandardMaterial
            color={isLocked ? "#EF4444" : "#0F766E"}
            emissive={isLocked ? "#B91C1C" : "#000000"}
            emissiveIntensity={isLocked ? 0.35 : 0}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[-door.width / 2 + 0.22, 1.14, 0.06]}>
          <boxGeometry args={[0.045, 0.52, 0.04]} />
          <meshStandardMaterial color="#111315" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function RoomTvScreen({
  tv,
  screenStream,
  isSharingHere,
  slideUrl,
}: {
  tv: TvScreenDef;
  screenStream: MediaStream | null;
  isSharingHere: boolean;
  slideUrl?: string | null;
}) {
  const idleTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 1024, 576);
      grad.addColorStop(0, "#0E1418");
      grad.addColorStop(1, "#0F3D3A");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 576);

      ctx.strokeStyle = "rgba(94, 234, 212, 0.35)";
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, 952, 504);

      ctx.fillStyle = "#5EEAD4";
      ctx.font = "700 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(tv.label.toUpperCase(), 512, 235);

      ctx.fillStyle = "#F8F7F4";
      ctx.font = "700 42px system-ui, sans-serif";
      ctx.fillText("Walk close to share screen", 512, 305);

      ctx.fillStyle = "rgba(248, 247, 244, 0.65)";
      ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText("Use the red button beside this TV to lock the door", 512, 355);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }, [tv.label]);

  const videoBundle = useMemo(() => {
    if (!isSharingHere || !screenStream) return null;
    const video = document.createElement("video");
    video.srcObject = screenStream;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.setAttribute("playsinline", "true");
    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    const refresh = () => {
      tex.needsUpdate = true;
      void video.play().catch(() => {});
    };
    video.addEventListener("loadeddata", refresh);
    video.addEventListener("canplay", refresh);
    video.addEventListener("playing", () => {
      tex.needsUpdate = true;
    });
    void video.play().catch(() => {});
    return { tex, video, refresh };
  }, [isSharingHere, screenStream]);

  const slideTexture = useMemo(() => {
    if (!slideUrl) return null;
    const img = new Image();
    img.crossOrigin = "anonymous";
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    img.onload = () => {
      tex.needsUpdate = true;
    };
    img.src = slideUrl;
    return tex;
  }, [slideUrl]);

  useEffect(() => () => idleTexture.dispose(), [idleTexture]);
  useEffect(() => () => slideTexture?.dispose(), [slideTexture]);
  useEffect(() => {
    return () => {
      if (videoBundle) {
        videoBundle.video.removeEventListener("loadeddata", videoBundle.refresh);
        videoBundle.video.removeEventListener("canplay", videoBundle.refresh);
        videoBundle.tex.dispose();
        videoBundle.video.srcObject = null;
      }
    };
  }, [videoBundle]);

  return (
    <group position={tv.position} rotation={[0, tv.rotationY, 0]}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[tv.width + 0.34, tv.height + 0.32, 0.08]} />
        <meshStandardMaterial color="#0F766E" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh>
        <boxGeometry args={[tv.width + 0.18, tv.height + 0.16, 0.08]} />
        <meshStandardMaterial color="#111315" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0, 0.068]}>
        <planeGeometry args={[tv.width, tv.height]} />
        <meshBasicMaterial
          map={videoBundle?.tex ?? slideTexture ?? idleTexture}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export type MobileInputState = {
  moveX: number;
  moveY: number;
};

function PlayerRig({
  name,
  color,
  settings,
  menuOpen,
  cameraMode,
  handRaised,
  isSpeaking,
  seatedChair,
  openDoors,
  lockedDoors,
  activeScreenRoom,
  mobileInputRef,
  onMoveBroadcast,
  onPointerLockChange,
  onNearbyChange,
}: {
  name: string;
  color: string;
  settings: RoomSettings;
  menuOpen: boolean;
  cameraMode: CameraMode;
  handRaised: boolean;
  isSpeaking: boolean;
  seatedChair: ChairSeat | null;
  openDoors: Record<RoomId, boolean>;
  lockedDoors: Record<RoomId, boolean>;
  activeScreenRoom: RoomId | null;
  mobileInputRef?: React.RefObject<MobileInputState>;
  onMoveBroadcast: (pos: [number, number, number], rotY: number, isSitting: boolean) => void;
  onPointerLockChange?: (locked: boolean) => void;
  onNearbyChange: (item: NearbyInteraction) => void;
}) {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  // Spawn inside the larger Center Hall facing North with a small random X offset applied on mount
  const pos = useRef<[number, number, number]>([0, 0, 6.2]);
  useEffect(() => {
    pos.current = [Number(((Math.random() - 0.5) * 3.2).toFixed(2)), 0, 6.2];
  }, []);
  const rotY = useRef<number>(Math.PI);
  const pitch = useRef<number>(-0.04);
  const isMovingRef = useRef(false);
  const avatarGroupRef = useRef<THREE.Group>(null);
  const lastBroadcast = useRef(0);
  const wasMovingRef = useRef(false);
  const lastNearbyKey = useRef<string>("none");
  const openDoorsRef = useRef(openDoors);
  const lockedDoorsRef = useRef(lockedDoors);
  const settingsRef = useRef(settings);
  const menuOpenRef = useRef(menuOpen);

  useEffect(() => {
    openDoorsRef.current = openDoors;
  }, [openDoors]);

  useEffect(() => {
    lockedDoorsRef.current = lockedDoors;
  }, [lockedDoors]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock?.();
    }
  }, [gl.domElement, menuOpen]);

  useEffect(() => {
    if (seatedChair) {
      pos.current = [...seatedChair.position];
      rotY.current = seatedChair.rotationY;
      onMoveBroadcast(pos.current, rotY.current, true);
    }
  }, [seatedChair, onMoveBroadcast]);

  useEffect(() => {
    const dom = gl.domElement;
    const handleMouseDown = (e: MouseEvent) => {
      if (menuOpenRef.current) return;
      if (e.button === 0 && document.pointerLockElement !== dom) {
        void dom.requestPointerLock?.();
      } else if (e.button === 2 && document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
    };
    const handleContextMenu = (e: MouseEvent) => {
      if (document.pointerLockElement === dom) e.preventDefault();
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (menuOpenRef.current || document.pointerLockElement !== dom) return;
      const s = settingsRef.current;
      const sens = 0.0024 * s.mouseSensitivity;
      const ySign = s.invertY ? 1 : -1;
      rotY.current -= e.movementX * sens;
      pitch.current = Math.max(-0.62, Math.min(0.62, pitch.current + e.movementY * sens * ySign));
    };
    const handleLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === dom);
    };

    let touchId: number | null = null;
    let lastTouchX = 0;
    let lastTouchY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (!t || touchId !== null) return;
      touchId = t.identifier;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i]!;
        if (t.identifier === touchId) {
          const dx = t.clientX - lastTouchX;
          const dy = t.clientY - lastTouchY;
          lastTouchX = t.clientX;
          lastTouchY = t.clientY;
          const s = settingsRef.current;
          const touchSens = 0.0045 * s.touchSensitivity;
          const ySign = s.invertY ? 1 : -1;
          rotY.current -= dx * touchSens;
          pitch.current = Math.max(-0.62, Math.min(0.62, pitch.current + dy * touchSens * ySign));
          break;
        }
      }
    };
    const handleTouchEnd = (e: TouchEvent) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i]!.identifier === touchId) {
          touchId = null;
          break;
        }
      }
    };

    dom.addEventListener("mousedown", handleMouseDown);
    dom.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("pointerlockchange", handleLockChange);
    dom.addEventListener("touchstart", handleTouchStart, { passive: true });
    dom.addEventListener("touchmove", handleTouchMove, { passive: true });
    dom.addEventListener("touchend", handleTouchEnd, { passive: true });
    dom.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    return () => {
      dom.removeEventListener("mousedown", handleMouseDown);
      dom.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("pointerlockchange", handleLockChange);
      dom.removeEventListener("touchstart", handleTouchStart);
      dom.removeEventListener("touchmove", handleTouchMove);
      dom.removeEventListener("touchend", handleTouchEnd);
      dom.removeEventListener("touchcancel", handleTouchEnd);
      if (document.pointerLockElement === dom) document.exitPointerLock?.();
    };
  }, [gl.domElement, onPointerLockChange]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      keys.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;
    const mob = mobileInputRef?.current;
    const kb = settingsRef.current.keybinds;

    const kbForward = menuOpenRef.current
      ? 0
      : (k[kb.forward] || k["KeyW"] || k["ArrowUp"] ? 1 : 0) -
        (k[kb.backward] || k["ArrowDown"] ? 1 : 0);
    const kbStrafe = menuOpenRef.current
      ? 0
      : (k[kb.right] || k["ArrowRight"] ? 1 : 0) -
        (k[kb.left] || k["ArrowLeft"] ? 1 : 0);
    const forward = kbForward !== 0 ? kbForward : menuOpenRef.current ? 0 : mob?.moveY ?? 0;
    const strafe = kbStrafe !== 0 ? kbStrafe : menuOpenRef.current ? 0 : mob?.moveX ?? 0;

    const moving = !seatedChair && (Math.abs(forward) > 0.05 || Math.abs(strafe) > 0.05);
    isMovingRef.current = moving;

    if (moving) {
      const fwdX = Math.sin(rotY.current);
      const fwdZ = Math.cos(rotY.current);
      const rightX = -Math.cos(rotY.current);
      const rightZ = Math.sin(rotY.current);

      let mx = fwdX * forward + rightX * strafe;
      let mz = fwdZ * forward + rightZ * strafe;
      const len = Math.hypot(mx, mz);
      if (len > 0) {
        mx = (mx / len) * 4.6 * dt;
        mz = (mz / len) * 4.6 * dt;
      }

      const [cx, cz] = resolveCampusCollision(
        pos.current[0] + mx,
        pos.current[2] + mz,
        pos.current[0],
        pos.current[2],
        openDoorsRef.current
      );
      pos.current = [cx, 0, cz];
    }

    if (avatarGroupRef.current) {
      avatarGroupRef.current.position.set(pos.current[0], pos.current[1], pos.current[2]);
      avatarGroupRef.current.rotation.y = rotY.current;
    }

    const dirX = Math.sin(rotY.current);
    const dirZ = Math.cos(rotY.current);
    const desiredPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();

    if (cameraMode === "first") {
      const eyeY = seatedChair ? 1.38 : 1.62;
      desiredPos.set(pos.current[0] + dirX * 0.12, eyeY, pos.current[2] + dirZ * 0.12);
      lookAt.set(
        pos.current[0] + dirX * 5,
        eyeY + Math.sin(pitch.current) * 5,
        pos.current[2] + dirZ * 5
      );
    } else {
      const dist = 3.2;
      const region = getRoomAtPosition(pos.current[0], pos.current[2]);
      const bounds = REGION_BOUNDS[region];
      const camX = Math.max(
        bounds.minX + 0.45,
        Math.min(bounds.maxX - 0.45, pos.current[0] - dirX * dist)
      );
      const camZ = Math.max(
        bounds.minZ + 0.45,
        Math.min(bounds.maxZ - 0.45, pos.current[2] - dirZ * dist)
      );
      desiredPos.set(
        camX,
        Math.max(0.9, (seatedChair ? 2.15 : 2.38) - Math.sin(pitch.current) * 1.4),
        camZ
      );
      lookAt.set(
        pos.current[0] + dirX * 1.8,
        1.32 + Math.sin(pitch.current) * 2.2,
        pos.current[2] + dirZ * 1.8
      );
    }

    camera.position.lerp(desiredPos, cameraMode === "first" ? 0.36 : 0.15);
    camera.lookAt(lookAt);

    // Closest interactive target detection
    let nearby: NearbyInteraction = null;
    if (seatedChair) {
      nearby = { type: "stand", label: "Stand Up" };
    } else {
      const region = getRoomAtPosition(pos.current[0], pos.current[2]);

      // 1. Red door-control button beside each TV
      let bestBtn: { btn: RoomButtonDef; d: number } | null = null;
      for (const btn of ROOM_BUTTONS) {
        const d = Math.hypot(
          pos.current[0] - btn.interactSpot[0],
          pos.current[2] - btn.interactSpot[2]
        );
        if (d < 1.95 && (!bestBtn || d < bestBtn.d)) bestBtn = { btn, d };
      }

      // 2. Center Hall Kiosks (Room Hub & Career Board)
      let bestKiosk: { kiosk: KioskDef; d: number } | null = null;
      for (const kiosk of CAMPUS_KIOSKS) {
        const d = Math.hypot(
          pos.current[0] - kiosk.interactSpot[0],
          pos.current[2] - kiosk.interactSpot[2]
        );
        if (d < 2.2 && (!bestKiosk || d < bestKiosk.d)) bestKiosk = { kiosk, d };
      }

      // 3. Room TVs (tight 1.55m zone right by screen so Presenter/Study chairs stay cleanly clickable)
      let bestTv: { tv: TvScreenDef; d: number } | null = null;
      for (const tv of CAMPUS_TVS) {
        const d = Math.hypot(
          pos.current[0] - tv.interactSpot[0],
          pos.current[2] - tv.interactSpot[2]
        );
        if (d < 1.55 && (!bestTv || d < bestTv.d)) bestTv = { tv, d };
      }

      // 4. Sliding room doors (respect lock when outside in the hall!)
      let bestDoor: { door: DoorDef; d: number } | null = null;
      for (const door of CAMPUS_DOORS) {
        const d = Math.hypot(
          pos.current[0] - door.center[0],
          pos.current[2] - door.center[2]
        );
        if (d < 2.4 && (!bestDoor || d < bestDoor.d)) bestDoor = { door, d };
      }

      // 5. Chairs & Café stools
      let bestChair: { chair: ChairSeat; d: number } | null = null;
      for (const chair of CAMPUS_CHAIRS) {
        const d = Math.hypot(
          pos.current[0] - chair.position[0],
          pos.current[2] - chair.position[2]
        );
        if (d < 1.55 && (!bestChair || d < bestChair.d)) bestChair = { chair, d };
      }

      if (bestBtn) {
        const locked = lockedDoorsRef.current[bestBtn.btn.roomId];
        nearby = {
          type: "button",
          roomId: bestBtn.btn.roomId,
          label: locked ? "Unlock & Open Door" : "Close & Lock Door",
        };
      } else if (bestKiosk) {
        nearby =
          bestKiosk.kiosk.id === "room_hub"
            ? { type: "hub", label: "Open Room Hub (Create / Join)" }
            : { type: "room_code", label: "Copy Room Code & Invite Link" };
      } else if (bestTv) {
        nearby = {
          type: "tv",
          roomId: bestTv.tv.roomId,
          label:
            activeScreenRoom === bestTv.tv.roomId
              ? `Stop Sharing on ${bestTv.tv.label}`
              : `Share Screen on ${bestTv.tv.label}`,
        };
      } else if (bestDoor) {
        const isOpen = openDoorsRef.current[bestDoor.door.id];
        const isLocked = lockedDoorsRef.current[bestDoor.door.id];
        const isInside = region === bestDoor.door.id;
        if (isLocked && !isInside) {
          nearby = {
            type: "door",
            doorId: bestDoor.door.id,
            label: `${bestDoor.door.label} is Locked (In Session)`,
          };
        } else {
          nearby = {
            type: "door",
            doorId: bestDoor.door.id,
            label: `${isOpen ? "Close" : "Open"} ${bestDoor.door.label} Door`,
          };
        }
      } else if (bestChair) {
        nearby = {
          type: "chair",
          chair: bestChair.chair,
          label: `Sit · ${bestChair.chair.label}`,
        };
      }
    }

    const nearbyKey = nearby ? `${nearby.type}:${nearby.label}` : "none";
    if (nearbyKey !== lastNearbyKey.current) {
      lastNearbyKey.current = nearbyKey;
      onNearbyChange(nearby);
    }

    const now = state.clock.elapsedTime;
    const justStopped = wasMovingRef.current && !moving;
    wasMovingRef.current = moving;
    if ((moving && now - lastBroadcast.current > 0.05) || justStopped) {
      lastBroadcast.current = now;
      onMoveBroadcast(pos.current, rotY.current, false);
    }
  });

  return (
    <group ref={avatarGroupRef}>
      <StyledAvatar
        name={name}
        color={color}
        avatar={settings.avatar}
        showNameTag={settings.showNameTags}
        position={[0, 0, 0]}
        rotationY={0}
        movingRef={isMovingRef}
        isSitting={Boolean(seatedChair)}
        handRaised={handRaised}
        isSpeaking={isSpeaking}
        isSelf
        hideBody={cameraMode === "first"}
      />
    </group>
  );
}

/**
 * Reusable solid-plus-glass wall section with a clean door opening in the middle.
 */
function WallWithDoorOpening({
  position,
  rotationY = 0,
  totalWidth,
  doorWidth,
}: {
  position: [number, number, number];
  rotationY?: number;
  totalWidth: number;
  doorWidth: number;
}) {
  const sideW = (totalWidth - doorWidth) / 2;
  const sideOffset = doorWidth / 2 + sideW / 2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-sideOffset, sideOffset].map((sx, idx) => (
        <group key={idx} position={[sx, 0, 0]}>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[sideW, 1.12, 0.2]} />
            <meshStandardMaterial color="#F8F7F4" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <boxGeometry args={[sideW, 2.86, 0.08]} />
            <meshStandardMaterial color="#D4E8E7" transparent opacity={0.38} roughness={0.1} />
          </mesh>
          <mesh position={[0, 4.68, 0]}>
            <boxGeometry args={[sideW, 1.44, 0.2]} />
            <meshStandardMaterial color="#111315" roughness={0.7} />
          </mesh>
        </group>
      ))}
      {/* Header directly above door opening */}
      <mesh position={[0, 4.18, 0]}>
        <boxGeometry args={[doorWidth, 2.44, 0.2]} />
        <meshStandardMaterial color="#111315" roughness={0.7} />
      </mesh>
    </group>
  );
}

/**
 * Skill Bridge Hub-and-Spoke 3D Virtual Campus:
 * - Center Hall (14×14m) with Nafoura fountain, Room Hub & Career Board kiosks, café corner,
 *   and sealed big glass Main Entrance door looking out onto a sunlit city street diorama.
 * - 3 spacious rooms behind sliding glass doors with live occupancy signs & red lock buttons beside each TV.
 */
export function MeetingRoomScene({
  roomCode,
  userName,
  userColor,
  settings,
  menuOpen,
  cameraMode,
  handRaised,
  isSpeaking,
  seatedChair,
  openDoors,
  lockedDoors,
  roomOccupancy,
  activeScreenRoom,
  sharedSlideUrls,
  remoteScreenByRoom,
  localRegion,
  nearbyInteraction,
  remotePeers,
  peerVideoStreams,
  screenStream,
  mobileInputRef,
  onSelectChair,
  onToggleRoomLock,
  onMoveBroadcast,
  onPointerLockChange,
  onNearbyChange,
}: {
  roomCode: string;
  userName: string;
  userColor: string;
  settings: RoomSettings;
  menuOpen: boolean;
  cameraMode: CameraMode;
  handRaised: boolean;
  isSpeaking: boolean;
  seatedChair: ChairSeat | null;
  openDoors: Record<RoomId, boolean>;
  lockedDoors: Record<RoomId, boolean>;
  roomOccupancy: Record<RoomId, number>;
  activeScreenRoom: RoomId | null;
  sharedSlideUrls?: Partial<Record<RoomId, string>>;
  remoteScreenByRoom?: Partial<Record<RoomId, MediaStream>>;
  localRegion?: ReturnType<typeof getRoomAtPosition>;
  nearbyInteraction: NearbyInteraction;
  remotePeers: RemotePeerState[];
  peerVideoStreams?: Record<string, MediaStream>;
  screenStream: MediaStream | null;
  mobileInputRef?: React.RefObject<MobileInputState>;
  onSelectChair: (seat: ChairSeat) => void;
  onToggleRoomLock: (roomId: RoomId) => void;
  onMoveBroadcast: (pos: [number, number, number], rotY: number, isSitting: boolean) => void;
  onPointerLockChange?: (locked: boolean) => void;
  onNearbyChange: (item: NearbyInteraction) => void;
}) {
  const oakTex = useMemo(() => createOakFloorTexture(), []);
  const tileTex = useMemo(() => createAtriumTileTexture(), []);

  useEffect(() => {
    return () => {
      oakTex.dispose();
      tileTex.dispose();
    };
  }, [oakTex, tileTex]);

  const highlightedChairId =
    nearbyInteraction?.type === "chair" ? nearbyInteraction.chair.id : null;

  const dpr: [number, number] =
    settings.graphics === "low"
      ? [0.75, 1]
      : settings.graphics === "high"
        ? [1, 2]
        : [1, 1.5];
  const enableShadows = settings.graphics !== "low";

  return (
    <Canvas
      shadows={enableShadows}
      dpr={dpr}
      camera={{ position: [0, 2.38, 6.2], fov: 58 }}
      gl={{
        antialias: settings.graphics !== "low",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={["#DCE9F0"]} />
      <fog attach="fog" args={["#E9E7E0", 28, 64]} />

      {settings.graphics !== "low" && (
        <Environment preset="city" environmentIntensity={0.44} />
      )}
      <hemisphereLight args={["#FFFFFF", "#CFC9BE", 0.96]} />
      <directionalLight
        position={[10, 14, 10]}
        intensity={1.18}
        castShadow={enableShadows}
        shadow-mapSize-width={settings.graphics === "high" ? 2048 : 1024}
        shadow-mapSize-height={settings.graphics === "high" ? 2048 : 1024}
      />

      {/* ─── FLOORS ───────────────────────────────────────────────────── */}
      {/* Center Hall (Terrazzo 18×18m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[HALL_HALF * 2, HALL_HALF * 2]} />
        <meshStandardMaterial map={tileTex} roughness={0.6} />
      </mesh>
      {/* Boardroom (Warm Oak 14×13m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -(HALL_HALF + ROOM_HALF_SPAN)]} receiveShadow>
        <planeGeometry args={[BOARDROOM_HALF_X * 2, ROOM_HALF_SPAN * 2]} />
        <meshStandardMaterial map={oakTex} roughness={0.78} />
      </mesh>
      {/* Study Lounge (Warm Oak 13×13m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-(HALL_HALF + ROOM_HALF_SPAN), 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_HALF_SPAN * 2, ROOM_HALF_SPAN * 2]} />
        <meshStandardMaterial map={oakTex} roughness={0.78} />
      </mesh>
      {/* Interview Pod (Warm Oak 13×13m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[HALL_HALF + ROOM_HALF_SPAN, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_HALF_SPAN * 2, ROOM_HALF_SPAN * 2]} />
        <meshStandardMaterial map={oakTex} roughness={0.78} />
      </mesh>

      {enableShadows && (
        <ContactShadows position={[0, 0.01, -2]} opacity={0.26} scale={48} blur={2.4} far={6} />
      )}

      {/* ─── CEILINGS & SKYLIGHTS ─────────────────────────────────────── */}
      {[
        { pos: [0, 5.4, 0] as [number, number, number], size: [18, 18] as [number, number] },
        { pos: [0, 4.8, -(HALL_HALF + ROOM_HALF_SPAN)] as [number, number, number], size: [14, 13] as [number, number] },
        { pos: [-(HALL_HALF + ROOM_HALF_SPAN), 4.8, 0] as [number, number, number], size: [13, 13] as [number, number] },
        { pos: [HALL_HALF + ROOM_HALF_SPAN, 4.8, 0] as [number, number, number], size: [13, 13] as [number, number] },
      ].map((c, i) => (
        <group key={i}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={c.pos}>
            <planeGeometry args={c.size} />
            <meshStandardMaterial color="#F8F7F4" roughness={0.95} />
          </mesh>
          <mesh position={[c.pos[0], i === 0 ? 5.34 : 4.74, c.pos[2]]}>
            <boxGeometry args={[i === 0 ? 7.6 : 3.6, 0.06, i === 0 ? 7.6 : 1.1]} />
            <meshStandardMaterial color="#E6F4F3" emissive="#FFFFFF" emissiveIntensity={1.3} />
          </mesh>
        </group>
      ))}

      {/* ─── CENTER HALL WALLS & 3 DOORS ──────────────────────────────── */}
      <WallWithDoorOpening position={[0, 0, -HALL_HALF]} totalWidth={18} doorWidth={2.6} />
      <WallWithDoorOpening
        position={[-HALL_HALF, 0, 0]}
        rotationY={Math.PI / 2}
        totalWidth={18}
        doorWidth={2.4}
      />
      <WallWithDoorOpening
        position={[HALL_HALF, 0, 0]}
        rotationY={-Math.PI / 2}
        totalWidth={18}
        doorWidth={2.4}
      />

      {/* South Sealed Main Entrance Glass Door + Outside Street Diorama */}
      <MainEntranceStreet />

      {/* ─── ROOM OUTER WALLS ─────────────────────────────────────────── */}
      {/* Boardroom outer walls */}
      <mesh position={[0, 2.4, -ROOM_OUTER]} receiveShadow>
        <boxGeometry args={[14.2, 4.8, 0.24]} />
        <meshStandardMaterial color="#F8F7F4" roughness={0.9} />
      </mesh>
      <mesh position={[-BOARDROOM_HALF_X, 2.4, -(HALL_HALF + ROOM_HALF_SPAN)]}>
        <boxGeometry args={[0.24, 4.8, 13.2]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      <mesh position={[BOARDROOM_HALF_X, 2.4, -(HALL_HALF + ROOM_HALF_SPAN)]}>
        <boxGeometry args={[0.24, 4.8, 13.2]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      {/* Emerald acoustic slats behind Boardroom TV */}
      {[-3.6, -3.25, -2.9, 2.9, 3.25, 3.6].map((sx) => (
        <mesh key={sx} position={[sx, 2.4, -ROOM_OUTER + 0.14]}>
          <boxGeometry args={[0.14, 4.3, 0.08]} />
          <meshStandardMaterial color="#0F766E" roughness={0.55} />
        </mesh>
      ))}

      {/* Study Lounge outer walls */}
      <mesh position={[-ROOM_OUTER, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.24, 4.8, 13.2]} />
        <meshStandardMaterial color="#F8F7F4" roughness={0.9} />
      </mesh>
      <mesh position={[-(HALL_HALF + ROOM_HALF_SPAN), 2.4, -ROOM_HALF_SPAN]}>
        <boxGeometry args={[13.2, 4.8, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      <mesh position={[-(HALL_HALF + ROOM_HALF_SPAN), 2.4, ROOM_HALF_SPAN]}>
        <boxGeometry args={[13.2, 4.8, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>

      {/* Interview Pod outer walls */}
      <mesh position={[ROOM_OUTER, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.24, 4.8, 13.2]} />
        <meshStandardMaterial color="#F8F7F4" roughness={0.9} />
      </mesh>
      <mesh position={[HALL_HALF + ROOM_HALF_SPAN, 2.4, -ROOM_HALF_SPAN]}>
        <boxGeometry args={[13.2, 4.8, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>
      <mesh position={[HALL_HALF + ROOM_HALF_SPAN, 2.4, ROOM_HALF_SPAN]}>
        <boxGeometry args={[13.2, 4.8, 0.24]} />
        <meshStandardMaterial color="#F1EFE8" roughness={0.9} />
      </mesh>

      {/* ─── CENTER HALL FEATURES ─────────────────────────────────────── */}
      <NafouraFountain enableLight={enableShadows} />
      {CAMPUS_KIOSKS.map((kiosk) => (
        <CampusKiosk
          key={kiosk.id}
          kiosk={kiosk}
          roomCode={roomCode}
          participantCount={remotePeers.length + 1}
        />
      ))}

      {/* Café Corner high-top table near the street entrance window */}
      <group position={[6.4, 0, 6.45]}>
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 0.06, 22]} />
          <meshStandardMaterial color="#8B6B4D" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.22, 0.92, 14]} />
          <meshStandardMaterial color="#111315" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>

      {/* ─── 3 DOORS, 3 TVS, 3 RED LOCK BUTTONS ───────────────────────── */}
      {CAMPUS_DOORS.map((door) => (
        <SlidingDoor
          key={door.id}
          door={door}
          isOpen={openDoors[door.id]}
          isLocked={lockedDoors[door.id]}
          occupants={roomOccupancy[door.id]}
        />
      ))}

      {CAMPUS_TVS.map((tv) => {
        const remoteStream = remoteScreenByRoom?.[tv.roomId] ?? null;
        const effectiveStream =
          activeScreenRoom === tv.roomId && screenStream ? screenStream : remoteStream;
        return (
          <RoomTvScreen
            key={tv.roomId}
            tv={tv}
            screenStream={effectiveStream}
            isSharingHere={Boolean(effectiveStream)}
            slideUrl={sharedSlideUrls?.[tv.roomId] ?? null}
          />
        );
      })}

      {ROOM_BUTTONS.map((btn) => (
        <DoorLockButton
          key={btn.roomId}
          def={btn}
          isLocked={lockedDoors[btn.roomId]}
          onToggle={onToggleRoomLock}
        />
      ))}

      {/* ─── SPACIOUS ROOM TABLES ─────────────────────────────────────── */}
      {/* Boardroom Table (3.2 × 6.4m) */}
      <group position={[0, 0, -15.2]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.09, 6.4]} />
          <meshStandardMaterial color="#6D4F3A" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.79, 0]}>
          <boxGeometry args={[0.24, 0.015, 5.4]} />
          <meshStandardMaterial color="#0F766E" roughness={0.5} />
        </mesh>
        {[[-1.2, 0.36, -2.5], [1.2, 0.36, -2.5], [-1.2, 0.36, 2.5], [1.2, 0.36, 2.5]].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <boxGeometry args={[0.14, 0.72, 0.14]} />
            <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* Study Lounge Table (5.0 × 2.8m) */}
      <group position={[-15.3, 0, 0]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.0, 0.09, 2.8]} />
          <meshStandardMaterial color="#8B6B4D" roughness={0.52} />
        </mesh>
        {[[-2.0, 0.36, -1.0], [2.0, 0.36, -1.0], [-2.0, 0.36, 1.0], [2.0, 0.36, 1.0]].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <boxGeometry args={[0.12, 0.72, 0.12]} />
            <meshStandardMaterial color="#111315" metalness={0.5} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* Interview Pod Table (2.8 × 3.8m) */}
      <group position={[15.3, 0, 0]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.08, 3.8]} />
          <meshStandardMaterial color="#5D4433" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.32, 0.72, 16]} />
          <meshStandardMaterial color="#111315" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>

      {/* ─── ALL 20 SEATS (18 room chairs + 2 café stools) ───────────── */}
      {CAMPUS_CHAIRS.map((seat) => (
        <MeetingChair
          key={seat.id}
          seat={seat}
          occupied={seatedChair?.id === seat.id}
          highlighted={highlightedChairId === seat.id}
          onSelect={onSelectChair}
        />
      ))}

      {/* ─── PLANTS ACROSS CAMPUS ──────────────────────────────────────── */}
      <RoomPlant position={[-7.5, 0, 7.5]} />
      <RoomPlant position={[-7.5, 0, -7.5]} />
      <RoomPlant position={[7.5, 0, -7.5]} />
      <RoomPlant position={[-5.8, 0, -20.7]} />
      <RoomPlant position={[5.8, 0, -20.7]} />
      <RoomPlant position={[-20.7, 0, -5.3]} />
      <RoomPlant position={[-20.7, 0, 5.3]} />
      <RoomPlant position={[20.7, 0, -5.3]} />
      <RoomPlant position={[20.7, 0, 5.3]} />

      {/* ─── PLAYERS ──────────────────────────────────────────────────── */}
      <PlayerRig
        name={userName}
        color={userColor}
        settings={settings}
        menuOpen={menuOpen}
        cameraMode={cameraMode}
        handRaised={handRaised}
        isSpeaking={isSpeaking}
        seatedChair={seatedChair}
        openDoors={openDoors}
        lockedDoors={lockedDoors}
        activeScreenRoom={activeScreenRoom}
        mobileInputRef={mobileInputRef}
        onMoveBroadcast={onMoveBroadcast}
        onPointerLockChange={onPointerLockChange}
        onNearbyChange={onNearbyChange}
      />

      {remotePeers.map((peer) => {
        const peerRegion = getRoomAtPosition(peer.position[0], peer.position[2]);
        const myRegion = localRegion ?? "hall";
        // Hide name tag & webcam bubble when separated by a closed/locked wall (zero-cost occlusion!)
        let isOccluded = false;
        if (peerRegion !== myRegion) {
          if (peerRegion !== "hall" && myRegion !== "hall") {
            isOccluded = true;
          } else {
            const roomId: RoomId = peerRegion === "hall" ? (myRegion as RoomId) : (peerRegion as RoomId);
            isOccluded = lockedDoors[roomId] || !openDoors[roomId];
          }
        }
        return (
          <StyledAvatar
            key={peer.id}
            name={peer.name}
            color={peer.color}
            avatar={peer.avatar}
            showNameTag={settings.showNameTags}
            position={peer.position}
            rotationY={peer.rotationY}
            isSitting={peer.isSitting}
            handRaised={peer.handRaised}
            isSpeaking={peer.isSpeaking}
            videoStream={peerVideoStreams?.[peer.id] ?? null}
            occluded={isOccluded}
          />
        );
      })}
    </Canvas>
  );
}
