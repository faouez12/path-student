import {
  CAMPUS_DOORS,
  getRoomAtPosition,
  type CampusRegion,
  type RoomId,
} from "../components/campus-layout";

export type AudioRoute = {
  /** Normalized linear volume gain between 0 (silent) and 1 (full conference clarity). */
  gain: number;
  /** Low-pass filter cutoff frequency in Hz (20000 = crisp/clear, 900 = muffled doorway leak). */
  lowPassHz: number;
  /** Whether the speaker is currently audible to the listener. */
  audible: boolean;
  /** Short diagnostic reason useful for HUD/debugging. */
  reason:
    | "hall-proximity"
    | "hall-too-far"
    | "same-room"
    | "door-open-leak"
    | "door-closed-isolated"
    | "door-locked-isolated"
    | "different-rooms";
};

export type AcousticZoneBadge = {
  label: string;
  detail: string;
  tone: "hall" | "open" | "private";
};

const CLEAR_HZ = 20000;
const MUFFLED_HZ = 900;

/** Hall proximity audio parameters (meters) */
const HALL_FULL_DIST = 3.0;
const HALL_MAX_DIST = 9.0;

/** Distance from an open doorway where hallway listeners still hear muffled spill */
const DOOR_LEAK_DIST = 4.0;
const DOOR_LEAK_MAX_GAIN = 0.25;

/**
 * Pure deterministic Acoustic Zone router for the Skill Bridge 3D Campus.
 *
 * Rules:
 * - Hall ↔ Hall: smooth spatial proximity fade (100% within 3m → 0% at 9m).
 * - Room ↔ Same Room: flat 100% crisp conference volume (no distance dropoff).
 * - Hall ↔ Room (Door OPEN): muffled ~25% spill only within 4m of that doorway; 0% beyond.
 * - Hall ↔ Room (Door CLOSED or LOCKED): hard 0% isolation both ways.
 * - Room A ↔ Room B: always hard 0% isolation.
 */
export function computeAudioRoute(
  listenerPos: [number, number, number],
  speakerPos: [number, number, number],
  openDoors: Record<RoomId, boolean>,
  lockedDoors: Record<RoomId, boolean>
): AudioRoute {
  const listenerRegion = getRoomAtPosition(listenerPos[0], listenerPos[2]);
  const speakerRegion = getRoomAtPosition(speakerPos[0], speakerPos[2]);

  // 1. Both in the Center Hall → true spatial proximity audio
  if (listenerRegion === "hall" && speakerRegion === "hall") {
    const dist = Math.hypot(
      listenerPos[0] - speakerPos[0],
      listenerPos[2] - speakerPos[2]
    );
    if (dist <= HALL_FULL_DIST) {
      return { gain: 1, lowPassHz: CLEAR_HZ, audible: true, reason: "hall-proximity" };
    }
    if (dist >= HALL_MAX_DIST) {
      return { gain: 0, lowPassHz: CLEAR_HZ, audible: false, reason: "hall-too-far" };
    }
    const t = 1 - (dist - HALL_FULL_DIST) / (HALL_MAX_DIST - HALL_FULL_DIST);
    const gain = Number((t * t).toFixed(3));
    return { gain, lowPassHz: CLEAR_HZ, audible: gain > 0.01, reason: "hall-proximity" };
  }

  // 2. Both inside the exact same meeting room → crisp 100% flat conference call
  if (listenerRegion === speakerRegion) {
    return { gain: 1, lowPassHz: CLEAR_HZ, audible: true, reason: "same-room" };
  }

  // 3. Different closed rooms → zero cross-talk
  if (listenerRegion !== "hall" && speakerRegion !== "hall") {
    return { gain: 0, lowPassHz: MUFFLED_HZ, audible: false, reason: "different-rooms" };
  }

  // 4. One person is in the Hall and the other is inside a Room
  const roomId: RoomId = listenerRegion === "hall" ? (speakerRegion as RoomId) : (listenerRegion as RoomId);
  const hallPos = listenerRegion === "hall" ? listenerPos : speakerPos;

  if (lockedDoors[roomId]) {
    return { gain: 0, lowPassHz: MUFFLED_HZ, audible: false, reason: "door-locked-isolated" };
  }

  if (!openDoors[roomId]) {
    return { gain: 0, lowPassHz: MUFFLED_HZ, audible: false, reason: "door-closed-isolated" };
  }

  const door = CAMPUS_DOORS.find((d) => d.id === roomId);
  if (!door) {
    return { gain: 0, lowPassHz: MUFFLED_HZ, audible: false, reason: "door-closed-isolated" };
  }

  const distToDoor = Math.hypot(hallPos[0] - door.center[0], hallPos[2] - door.center[2]);
  if (distToDoor >= DOOR_LEAK_DIST) {
    return { gain: 0, lowPassHz: MUFFLED_HZ, audible: false, reason: "hall-too-far" };
  }

  const leakFactor = 1 - distToDoor / DOOR_LEAK_DIST;
  const gain = Number((leakFactor * DOOR_LEAK_MAX_GAIN).toFixed(3));
  return {
    gain,
    lowPassHz: MUFFLED_HZ,
    audible: gain > 0.01,
    reason: "door-open-leak",
  };
}

const ROOM_TITLES: Record<RoomId, string> = {
  boardroom: "Boardroom",
  study: "Study Lounge",
  interview: "Interview Pod",
};

/**
 * Returns the concise live Acoustic Zone badge shown in the top HUD.
 */
export function getAcousticZoneBadge(
  region: CampusRegion,
  openDoors: Record<RoomId, boolean>,
  lockedDoors: Record<RoomId, boolean>
): AcousticZoneBadge {
  if (region === "hall") {
    return {
      label: "Center Hall",
      detail: "Proximity Audio",
      tone: "hall",
    };
  }
  const title = ROOM_TITLES[region];
  if (lockedDoors[region]) {
    return {
      label: title,
      detail: "Soundproof · Locked",
      tone: "private",
    };
  }
  if (!openDoors[region]) {
    return {
      label: title,
      detail: "Soundproof · Closed",
      tone: "private",
    };
  }
  return {
    label: title,
    detail: "Door Open · Shared",
    tone: "open",
  };
}
