export type HairStyle = "short" | "curly" | "long" | "cap";
export type GraphicsPreset = "low" | "balanced" | "high";

export type AvatarConfig = {
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  jacketColor: string;
  pantsColor: string;
};

export type KeybindAction =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "interact"
  | "raiseHand"
  | "camera";

export type KeybindConfig = Record<KeybindAction, string>;

export type HudControlId = "joystick" | "interact" | "raiseHand" | "controls";

export type HudControlPlacement = {
  /** Horizontal position as % from left edge of screen (5 .. 95) */
  xPct: number;
  /** Vertical position as % from top edge of screen (10 .. 92) */
  yPct: number;
  /** Individual button scale (0.65 .. 1.45) */
  scale: number;
};

export type MobileHudConfig = Record<HudControlId, HudControlPlacement>;

export const DEFAULT_MOBILE_HUD: MobileHudConfig = {
  joystick: { xPct: 17.8, yPct: 73.7, scale: 1.45 },
  interact: { xPct: 81.8, yPct: 74.6, scale: 1.35 },
  raiseHand: { xPct: 89.5, yPct: 60.2, scale: 1 },
  controls: { xPct: 91.1, yPct: 79, scale: 1 },
};

export type RoomSettings = {
  displayName: string;
  avatar: AvatarConfig;
  keybinds: KeybindConfig;
  mouseSensitivity: number; // 0.4 .. 2.5
  touchSensitivity: number; // 0.4 .. 2.5
  mobileHud: MobileHudConfig;
  invertY: boolean;
  defaultCamera: "third" | "first";
  graphics: GraphicsPreset;
  showNameTags: boolean;
  muteOnJoin: boolean;
  selectedMicId: string;
  selectedCamId: string;
};

export const SKIN_TONES = [
  { label: "Warm Light", hex: "#F5D0B0" },
  { label: "Sand", hex: "#E6B88A" },
  { label: "Olive", hex: "#C99567" },
  { label: "Bronze", hex: "#A8744B" },
  { label: "Chestnut", hex: "#7C5032" },
  { label: "Deep", hex: "#4E3220" },
];

export const HAIR_COLORS = [
  { label: "Black", hex: "#1B1918" },
  { label: "Dark Brown", hex: "#3B281E" },
  { label: "Chestnut", hex: "#6B442A" },
  { label: "Blonde", hex: "#C49A5A" },
  { label: "Auburn", hex: "#8A3B28" },
  { label: "Silver", hex: "#9CA3AF" },
];

export const JACKET_COLORS = [
  { label: "Emerald", hex: "#0F766E" },
  { label: "Charcoal", hex: "#1F2937" },
  { label: "Cobalt", hex: "#2563EB" },
  { label: "Amber", hex: "#D97706" },
  { label: "Coral", hex: "#E11D48" },
  { label: "Slate", hex: "#475569" },
];

export const PANTS_COLORS = [
  { label: "Charcoal", hex: "#1E242B" },
  { label: "Navy", hex: "#1E293B" },
  { label: "Khaki", hex: "#8C7A61" },
  { label: "Black", hex: "#111315" },
];

export const HAIR_STYLES: Array<{ id: HairStyle; label: string }> = [
  { id: "short", label: "Short Swept" },
  { id: "curly", label: "Curly" },
  { id: "long", label: "Long" },
  { id: "cap", label: "Cap" },
];

export const DEFAULT_KEYBINDS: KeybindConfig = {
  forward: "KeyZ",
  backward: "KeyS",
  left: "KeyQ",
  right: "KeyD",
  interact: "Tab",
  raiseHand: "KeyA",
  camera: "KeyV",
};

export const KEYBIND_LABELS: Array<{ action: KeybindAction; label: string }> = [
  { action: "forward", label: "Move Forward" },
  { action: "backward", label: "Move Backward" },
  { action: "left", label: "Strafe Left" },
  { action: "right", label: "Strafe Right" },
  { action: "interact", label: "Interact (Chair / Door / TV)" },
  { action: "raiseHand", label: "Raise Hand" },
  { action: "camera", label: "Switch 3rd / 1st Camera" },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  skinTone: "#E6B88A",
  hairStyle: "short",
  hairColor: "#1B1918",
  jacketColor: "#0F766E",
  pantsColor: "#1E242B",
};

export function createDefaultRoomSettings(
  displayName: string,
  jacketColor = "#0F766E"
): RoomSettings {
  return {
    displayName,
    avatar: { ...DEFAULT_AVATAR, jacketColor },
    keybinds: { ...DEFAULT_KEYBINDS },
    mouseSensitivity: 1,
    touchSensitivity: 1,
    mobileHud: { ...DEFAULT_MOBILE_HUD },
    invertY: false,
    defaultCamera: "third",
    graphics: "balanced",
    showNameTags: true,
    muteOnJoin: true,
    selectedMicId: "",
    selectedCamId: "",
  };
}

const STORAGE_KEY = "skillbridge-room-settings-v1";

export function loadRoomSettings(
  fallbackName: string,
  fallbackColor = "#0F766E"
): RoomSettings {
  const base = createDefaultRoomSettings(fallbackName, fallbackColor);
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<RoomSettings>;
    return {
      ...base,
      ...parsed,
      displayName: parsed.displayName?.trim() || fallbackName,
      avatar: { ...base.avatar, ...(parsed.avatar ?? {}) },
      keybinds: { ...base.keybinds, ...(parsed.keybinds ?? {}) },
      mobileHud: {
        joystick: { ...base.mobileHud.joystick, ...(parsed.mobileHud?.joystick ?? {}) },
        interact: { ...base.mobileHud.interact, ...(parsed.mobileHud?.interact ?? {}) },
        raiseHand: { ...base.mobileHud.raiseHand, ...(parsed.mobileHud?.raiseHand ?? {}) },
        controls: { ...base.mobileHud.controls, ...(parsed.mobileHud?.controls ?? {}) },
      },
    };
  } catch {
    return base;
  }
}

export function saveRoomSettings(settings: RoomSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage unavailable
  }
}

/** Formats a KeyboardEvent.code like "KeyZ" or "Tab" into a crisp cap label. */
export function formatKeyCode(code: string): string {
  if (code.startsWith("Key")) return code.slice(3).toUpperCase();
  if (code.startsWith("Digit")) return code.slice(5);
  if (code === "Space") return "SPACE";
  if (code === "ArrowUp") return "↑";
  if (code === "ArrowDown") return "↓";
  if (code === "ArrowLeft") return "←";
  if (code === "ArrowRight") return "→";
  if (code === "ShiftLeft" || code === "ShiftRight") return "SHIFT";
  if (code === "ControlLeft" || code === "ControlRight") return "CTRL";
  return code.toUpperCase();
}
