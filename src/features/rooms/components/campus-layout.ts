export type RoomId = "boardroom" | "study" | "interview";
export type CampusRegion = "hall" | RoomId;

export type ChairSeat = {
  id: string;
  roomId: RoomId | "hall";
  label: string;
  position: [number, number, number];
  rotationY: number;
};

export type DoorDef = {
  id: RoomId;
  label: string;
  capacity: number;
  center: [number, number, number];
  rotationY: number;
  width: number;
};

export type TvScreenDef = {
  roomId: RoomId;
  label: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  interactSpot: [number, number, number];
};

export type RoomButtonDef = {
  roomId: RoomId;
  label: string;
  position: [number, number, number];
  rotationY: number;
  interactSpot: [number, number, number];
};

export type KioskDef = {
  id: "room_hub" | "room_code";
  label: string;
  position: [number, number, number];
  rotationY: number;
  interactSpot: [number, number, number];
};

/**
 * Hub-and-Spoke Campus Dimensions:
 * - Center Hall: 18m × 18m (x ∈ [-9, 9], z ∈ [-9, 9])
 *   - North Wall (z = -9): Door → Boardroom (14m × 13m, x ∈ [-7, 7], z ∈ [-22, -9])
 *   - West Wall  (x = -9): Door → Study Lounge (13m × 13m, x ∈ [-22, -9], z ∈ [-6.5, 6.5])
 *   - East Wall  (x = +9): Door → Interview Pod (13m × 13m, x ∈ [9, 22], z ∈ [-6.5, 6.5])
 *   - South Wall (z = +9): BIG SEALED Main Entrance Door looking out onto Street Diorama
 */
export const HALL_HALF = 9.0;
export const ROOM_OUTER = 22.0;
export const ROOM_HALF_SPAN = 6.5;
export const BOARDROOM_HALF_X = 7.0;

export const NAFOURA_COLLIDER = { x: 0, z: 0, radius: 3.35 };

export const REGION_BOUNDS: Record<
  CampusRegion,
  { minX: number; maxX: number; minZ: number; maxZ: number }
> = {
  hall: { minX: -HALL_HALF, maxX: HALL_HALF, minZ: -HALL_HALF, maxZ: HALL_HALF },
  boardroom: { minX: -BOARDROOM_HALF_X, maxX: BOARDROOM_HALF_X, minZ: -ROOM_OUTER, maxZ: -HALL_HALF },
  study: { minX: -ROOM_OUTER, maxX: -HALL_HALF, minZ: -ROOM_HALF_SPAN, maxZ: ROOM_HALF_SPAN },
  interview: { minX: HALL_HALF, maxX: ROOM_OUTER, minZ: -ROOM_HALF_SPAN, maxZ: ROOM_HALF_SPAN },
};

export function getRoomAtPosition(x: number, z: number): CampusRegion {
  if (z < -HALL_HALF) return "boardroom";
  if (x < -HALL_HALF) return "study";
  if (x > HALL_HALF) return "interview";
  return "hall";
}

// 3 sliding glass-and-charcoal doors off the larger Center Hall
export const CAMPUS_DOORS: DoorDef[] = [
  {
    id: "boardroom",
    label: "Boardroom",
    capacity: 8,
    center: [0, 0, -HALL_HALF],
    rotationY: 0,
    width: 2.6,
  },
  {
    id: "study",
    label: "Study Lounge",
    capacity: 6,
    center: [-HALL_HALF, 0, 0],
    rotationY: Math.PI / 2,
    width: 2.4,
  },
  {
    id: "interview",
    label: "Interview Pod",
    capacity: 4,
    center: [HALL_HALF, 0, 0],
    rotationY: -Math.PI / 2,
    width: 2.4,
  },
];

// 3 large room TVs (tight interact spots right in front of each screen so nearby chairs never get shadowed)
export const CAMPUS_TVS: TvScreenDef[] = [
  {
    roomId: "boardroom",
    label: "Boardroom TV",
    position: [0, 2.55, -ROOM_OUTER + 0.16],
    rotationY: 0,
    width: 5.8,
    height: 3.25,
    interactSpot: [0, 0, -ROOM_OUTER + 1.15],
  },
  {
    roomId: "study",
    label: "Study Lounge Screen",
    position: [-ROOM_OUTER + 0.16, 2.45, 0],
    rotationY: Math.PI / 2,
    width: 4.8,
    height: 2.7,
    interactSpot: [-ROOM_OUTER + 1.15, 0, 0],
  },
  {
    roomId: "interview",
    label: "Interview Pod Screen",
    position: [ROOM_OUTER - 0.16, 2.4, 0],
    rotationY: -Math.PI / 2,
    width: 4.4,
    height: 2.48,
    interactSpot: [ROOM_OUTER - 1.15, 0, 0],
  },
];

// Red Door-Control Button mounted right beside each room's TV
export const ROOM_BUTTONS: RoomButtonDef[] = [
  {
    roomId: "boardroom",
    label: "Boardroom Door Lock",
    position: [3.65, 1.4, -ROOM_OUTER + 0.18],
    rotationY: 0,
    interactSpot: [3.65, 0, -ROOM_OUTER + 1.5],
  },
  {
    roomId: "study",
    label: "Study Lounge Door Lock",
    position: [-ROOM_OUTER + 0.18, 1.4, -3.15],
    rotationY: Math.PI / 2,
    interactSpot: [-ROOM_OUTER + 1.5, 0, -3.15],
  },
  {
    roomId: "interview",
    label: "Interview Pod Door Lock",
    position: [ROOM_OUTER - 0.18, 1.4, 2.95],
    rotationY: -Math.PI / 2,
    interactSpot: [ROOM_OUTER - 1.5, 0, 2.95],
  },
];

// Interactive kiosks inside the Center Hall (Room Hub + Live Room Code Board)
export const CAMPUS_KIOSKS: KioskDef[] = [
  {
    id: "room_hub",
    label: "Room Hub",
    position: [-5.35, 0, -4.65],
    rotationY: Math.PI / 6,
    interactSpot: [-4.65, 0, -3.35],
  },
  {
    id: "room_code",
    label: "Room Code Board",
    position: [5.35, 0, -4.65],
    rotationY: -Math.PI / 6,
    interactSpot: [4.65, 0, -3.35],
  },
];

// 18 spacious room seats + 2 café stools in the Center Hall
export const CAMPUS_CHAIRS: ChairSeat[] = [
  // Boardroom (8 seats around 3.2m × 6.4m table at [0, 0, -15.2])
  { id: "b-0", roomId: "boardroom", label: "Boardroom Seat 1", position: [-2.35, 0, -17.3], rotationY: Math.PI / 2 },
  { id: "b-1", roomId: "boardroom", label: "Boardroom Seat 2", position: [-2.35, 0, -15.2], rotationY: Math.PI / 2 },
  { id: "b-2", roomId: "boardroom", label: "Boardroom Seat 3", position: [-2.35, 0, -13.1], rotationY: Math.PI / 2 },
  { id: "b-3", roomId: "boardroom", label: "Boardroom Seat 4", position: [2.35, 0, -17.3], rotationY: -Math.PI / 2 },
  { id: "b-4", roomId: "boardroom", label: "Boardroom Seat 5", position: [2.35, 0, -15.2], rotationY: -Math.PI / 2 },
  { id: "b-5", roomId: "boardroom", label: "Boardroom Seat 6", position: [2.35, 0, -13.1], rotationY: -Math.PI / 2 },
  { id: "b-6", roomId: "boardroom", label: "Boardroom Head Seat", position: [0, 0, -11.25], rotationY: Math.PI },
  { id: "b-7", roomId: "boardroom", label: "Presenter Seat", position: [0, 0, -18.75], rotationY: 0 },

  // Study Lounge (6 seats around 5.0m × 2.8m table at [-15.3, 0, 0])
  { id: "s-0", roomId: "study", label: "Study Seat 1", position: [-16.7, 0, -2.15], rotationY: 0 },
  { id: "s-1", roomId: "study", label: "Study Seat 2", position: [-13.9, 0, -2.15], rotationY: 0 },
  { id: "s-2", roomId: "study", label: "Study Seat 3", position: [-16.7, 0, 2.15], rotationY: Math.PI },
  { id: "s-3", roomId: "study", label: "Study Seat 4", position: [-13.9, 0, 2.15], rotationY: Math.PI },
  { id: "s-4", roomId: "study", label: "Study Seat 5", position: [-18.35, 0, 0], rotationY: Math.PI / 2 },
  { id: "s-5", roomId: "study", label: "Study Seat 6", position: [-12.0, 0, 0], rotationY: -Math.PI / 2 },

  // Interview Pod (4 seats around 2.8m × 3.8m table at [15.3, 0, 0])
  { id: "i-0", roomId: "interview", label: "Candidate Seat 1", position: [13.15, 0, -1.0], rotationY: Math.PI / 2 },
  { id: "i-1", roomId: "interview", label: "Candidate Seat 2", position: [13.15, 0, 1.0], rotationY: Math.PI / 2 },
  { id: "i-2", roomId: "interview", label: "Interviewer Seat 1", position: [17.45, 0, -1.0], rotationY: -Math.PI / 2 },
  { id: "i-3", roomId: "interview", label: "Interviewer Seat 2", position: [17.45, 0, 1.0], rotationY: -Math.PI / 2 },

  // Center Hall Café Corner stools (near street window)
  { id: "h-0", roomId: "hall", label: "Café Seat 1", position: [5.55, 0, 6.45], rotationY: Math.PI / 2 },
  { id: "h-1", roomId: "hall", label: "Café Seat 2", position: [7.25, 0, 6.45], rotationY: -Math.PI / 2 },
];

// AABB table & kiosk colliders [minX, maxX, minZ, maxZ]
const TABLE_COLLIDERS: Array<[number, number, number, number]> = [
  [-1.9, 1.9, -18.7, -11.7], // Boardroom table
  [-18.1, -12.5, -1.7, 1.7], // Study Lounge table
  [13.6, 17.0, -2.2, 2.2], // Interview Pod table
  [5.95, 6.85, 6.0, 6.9], // Café high-top table
  [-5.95, -4.75, -5.25, -4.05], // Room Hub kiosk base
  [4.75, 5.95, -5.25, -4.05], // Room Code kiosk base
];

/**
 * Resolves collisions across the plus-shaped 4-region campus:
 * - Respects open/closed sliding doors on North, West, and East walls of Center Hall
 * - South Main Entrance wall (z = +9) is permanently SEALED (non-opening glass street door)
 * - Circular collider around the upgraded central Nafoura fountain
 * - AABB colliders for tables & kiosk bases
 */
export function resolveCampusCollision(
  x: number,
  z: number,
  prevX: number,
  prevZ: number,
  openDoors: Record<RoomId, boolean>
): [number, number] {
  const r = 0.42;
  const prevRegion = getRoomAtPosition(prevX, prevZ);
  let nx = x;
  let nz = z;

  if (prevRegion === "hall") {
    nz = Math.min(HALL_HALF - r, nz);

    if (nz < -HALL_HALF + r) {
      const canPass = openDoors.boardroom && Math.abs(nx) < 1.1;
      if (!canPass) nz = -HALL_HALF + r;
    }

    if (nx < -HALL_HALF + r) {
      const canPass = openDoors.study && Math.abs(nz) < 1.02;
      if (!canPass) nx = -HALL_HALF + r;
    }

    if (nx > HALL_HALF - r) {
      const canPass = openDoors.interview && Math.abs(nz) < 1.02;
      if (!canPass) nx = HALL_HALF - r;
    }
  } else if (prevRegion === "boardroom") {
    nx = Math.max(-BOARDROOM_HALF_X + r, Math.min(BOARDROOM_HALF_X - r, nx));
    nz = Math.max(-ROOM_OUTER + r, nz);
    if (nz > -HALL_HALF - r) {
      const canPass = openDoors.boardroom && Math.abs(nx) < 1.1;
      if (!canPass) nz = -HALL_HALF - r;
    }
  } else if (prevRegion === "study") {
    nx = Math.max(-ROOM_OUTER + r, nx);
    nz = Math.max(-ROOM_HALF_SPAN + r, Math.min(ROOM_HALF_SPAN - r, nz));
    if (nx > -HALL_HALF - r) {
      const canPass = openDoors.study && Math.abs(nz) < 1.02;
      if (!canPass) nx = -HALL_HALF - r;
    }
  } else if (prevRegion === "interview") {
    nx = Math.min(ROOM_OUTER - r, nx);
    nz = Math.max(-ROOM_HALF_SPAN + r, Math.min(ROOM_HALF_SPAN - r, nz));
    if (nx < HALL_HALF + r) {
      const canPass = openDoors.interview && Math.abs(nz) < 1.02;
      if (!canPass) nx = HALL_HALF + r;
    }
  }

  // Central Nafoura fountain circular collider
  const dx = nx - NAFOURA_COLLIDER.x;
  const dz = nz - NAFOURA_COLLIDER.z;
  const dist = Math.hypot(dx, dz);
  const minDist = NAFOURA_COLLIDER.radius + r;
  if (dist < minDist) {
    const safe = dist > 0.001 ? dist : 0.001;
    nx = NAFOURA_COLLIDER.x + (dx / safe) * minDist;
    nz = NAFOURA_COLLIDER.z + (dz / safe) * minDist;
  }

  for (const [minX, maxX, minZ, maxZ] of TABLE_COLLIDERS) {
    if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
      const dxLeft = nx - minX;
      const dxRight = maxX - nx;
      const dzTop = nz - minZ;
      const dzBottom = maxZ - nz;
      const m = Math.min(dxLeft, dxRight, dzTop, dzBottom);
      if (m === dxLeft) nx = minX;
      else if (m === dxRight) nx = maxX;
      else if (m === dzTop) nz = minZ;
      else nz = maxZ;
    }
  }

  return [nx, nz];
}
