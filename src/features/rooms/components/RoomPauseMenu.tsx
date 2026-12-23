"use client";

import {
  ArrowLeft,
  Gamepad2,
  LogOut,
  Mic,
  MonitorCog,
  Play,
  RotateCcw,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_KEYBINDS,
  formatKeyCode,
  type GraphicsPreset,
  HAIR_COLORS,
  HAIR_STYLES,
  JACKET_COLORS,
  KEYBIND_LABELS,
  type KeybindAction,
  PANTS_COLORS,
  type RoomSettings,
  SKIN_TONES,
} from "./room-settings";

type SettingsTab = "character" | "audio" | "controls" | "graphics";

/**
 * Esc Pause Menu Pop-Up & 4-Tab In-Room Settings Panel:
 * - Main view: Continue · Settings · Leave Room
 * - Settings tabs: Character (live customizable avatar) · Audio & Video · Controls (remappable PC keys + minimal phone slider) · Graphics (Low/Balanced/High)
 */
export function RoomPauseMenu({
  open,
  settings,
  isTouchDevice = false,
  onChange,
  onEditMobileHud,
  onResume,
  onLeave,
}: {
  open: boolean;
  settings: RoomSettings;
  isTouchDevice?: boolean;
  onChange: (next: RoomSettings) => void;
  onEditMobileHud?: () => void;
  onResume: () => void;
  onLeave: () => void;
}) {
  const [view, setView] = useState<"menu" | "settings">("menu");
  const [activeTab, setActiveTab] = useState<SettingsTab>("character");
  const [rebindingAction, setRebindingAction] = useState<KeybindAction | null>(null);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [cams, setCams] = useState<MediaDeviceInfo[]>([]);

  // Enumerate connected mics/cams when Audio tab opens
  useEffect(() => {
    if (!open || view !== "settings" || activeTab !== "audio") return;
    navigator.mediaDevices
      ?.enumerateDevices()
      .then((devices) => {
        setMics(devices.filter((d) => d.kind === "audioinput"));
        setCams(devices.filter((d) => d.kind === "videoinput"));
      })
      .catch(() => {});
  }, [activeTab, open, view]);

  // Live click-to-rebind listener for PC keys
  useEffect(() => {
    if (!rebindingAction) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape") {
        setRebindingAction(null);
        return;
      }
      onChange({
        ...settings,
        keybinds: { ...settings.keybinds, [rebindingAction]: e.code },
      });
      setRebindingAction(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onChange, rebindingAction, settings]);

  if (!open) return null;

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof UserCircle2 }> = [
    { id: "character", label: "Character", icon: UserCircle2 },
    { id: "audio", label: "Audio & Video", icon: Mic },
    { id: "controls", label: "Controls", icon: Gamepad2 },
    { id: "graphics", label: "Graphics", icon: MonitorCog },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Room Menu"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#111315]/78 p-4 backdrop-blur-md"
    >
      {view === "menu" ? (
        <div className="w-full max-w-sm space-y-5 rounded-2xl border border-white/15 bg-[#111315] p-7 text-center text-[#F8F7F4] shadow-2xl">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EEAD4]">
              Skill Bridge · Paused
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold uppercase tracking-tight">
              Room Menu
            </h2>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onResume}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#14B8A6]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Continue</span>
            </button>

            <button
              type="button"
              onClick={() => setView("settings")}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#5EEAD4] hover:bg-white/10"
            >
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={onLeave}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-600/15 px-5 text-xs font-bold uppercase tracking-[0.14em] text-rose-200 transition-colors hover:bg-rose-600 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span>Leave Room</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111315] text-[#F8F7F4] shadow-2xl">
          {/* Settings Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <button
              type="button"
              onClick={() => {
                setRebindingAction(null);
                setView("menu");
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/75 hover:text-[#5EEAD4]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Menu</span>
            </button>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-wider">
              Room Settings
            </h2>
            <button
              type="button"
              onClick={onResume}
              aria-label="Close settings"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-4 border-b border-white/10 bg-black/25">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRebindingAction(null);
                    setActiveTab(tab.id);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-1.5 border-b-2 px-2 py-3 text-[11px] font-bold uppercase tracking-wider transition-colors",
                    active
                      ? "border-[#14B8A6] bg-white/5 text-[#5EEAD4]"
                      : "border-transparent text-white/60 hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
            {activeTab === "character" && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block font-bold uppercase tracking-wider text-white/70">
                    Display Name
                  </label>
                  <input
                    value={settings.displayName}
                    onChange={(e) =>
                      onChange({ ...settings, displayName: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-white/20 bg-white/5 px-3 text-sm text-white outline-none focus:border-[#5EEAD4]"
                  />
                </div>

                <div>
                  <p className="mb-2 font-bold uppercase tracking-wider text-white/70">
                    Hair Style
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...settings,
                            avatar: { ...settings.avatar, hairStyle: hs.id },
                          })
                        }
                        className={cn(
                          "cursor-pointer rounded-lg border px-2 py-2 font-bold uppercase tracking-wider transition-colors",
                          settings.avatar.hairStyle === hs.id
                            ? "border-[#14B8A6] bg-[#0F766E] text-white"
                            : "border-white/15 bg-white/5 text-white/75 hover:border-white/40"
                        )}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorRow
                  label="Jacket Color"
                  options={JACKET_COLORS}
                  value={settings.avatar.jacketColor}
                  onPick={(hex) =>
                    onChange({
                      ...settings,
                      avatar: { ...settings.avatar, jacketColor: hex },
                    })
                  }
                />
                <ColorRow
                  label="Skin Tone"
                  options={SKIN_TONES}
                  value={settings.avatar.skinTone}
                  onPick={(hex) =>
                    onChange({
                      ...settings,
                      avatar: { ...settings.avatar, skinTone: hex },
                    })
                  }
                />
                <ColorRow
                  label="Hair Color"
                  options={HAIR_COLORS}
                  value={settings.avatar.hairColor}
                  onPick={(hex) =>
                    onChange({
                      ...settings,
                      avatar: { ...settings.avatar, hairColor: hex },
                    })
                  }
                />
                <ColorRow
                  label="Pants Color"
                  options={PANTS_COLORS}
                  value={settings.avatar.pantsColor}
                  onPick={(hex) =>
                    onChange({
                      ...settings,
                      avatar: { ...settings.avatar, pantsColor: hex },
                    })
                  }
                />
              </div>
            )}

            {activeTab === "audio" && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-bold uppercase tracking-wider text-white/70">
                    Microphone Device
                  </label>
                  <select
                    value={settings.selectedMicId}
                    onChange={(e) =>
                      onChange({ ...settings, selectedMicId: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-white/20 bg-[#1B1F23] px-3 text-sm text-white outline-none focus:border-[#5EEAD4]"
                  >
                    <option value="">Default Microphone</option>
                    {mics.map((m, i) => (
                      <option key={m.deviceId || i} value={m.deviceId}>
                        {m.label || `Microphone ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-bold uppercase tracking-wider text-white/70">
                    Webcam Device
                  </label>
                  <select
                    value={settings.selectedCamId}
                    onChange={(e) =>
                      onChange({ ...settings, selectedCamId: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-white/20 bg-[#1B1F23] px-3 text-sm text-white outline-none focus:border-[#5EEAD4]"
                  >
                    <option value="">Default Camera</option>
                    {cams.map((c, i) => (
                      <option key={c.deviceId || i} value={c.deviceId}>
                        {c.label || `Camera ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/15 bg-white/5 p-3.5">
                  <span className="font-semibold text-white/90">
                    Mute microphone automatically when entering a room
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.muteOnJoin}
                    onChange={(e) =>
                      onChange({ ...settings, muteOnJoin: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0F766E]"
                  />
                </label>
              </div>
            )}

            {activeTab === "controls" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between font-bold uppercase tracking-wider text-white/75">
                      <span>Mouse Sensitivity</span>
                      <span className="font-mono text-[#5EEAD4]">
                        {settings.mouseSensitivity.toFixed(1)}×
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={2.4}
                      step={0.1}
                      value={settings.mouseSensitivity}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          mouseSensitivity: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#0F766E]"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between font-bold uppercase tracking-wider text-white/75">
                      <span>Phone Touch Sensitivity</span>
                      <span className="font-mono text-[#5EEAD4]">
                        {settings.touchSensitivity.toFixed(1)}×
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={2.4}
                      step={0.1}
                      value={settings.touchSensitivity}
                      onChange={(e) =>
                        onChange({
                          ...settings,
                          touchSensitivity: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#0F766E]"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/15 bg-white/5 p-3">
                  <span className="font-semibold text-white/90">
                    Invert Vertical Look (Y-Axis)
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.invertY}
                    onChange={(e) =>
                      onChange({ ...settings, invertY: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0F766E]"
                  />
                </label>

                {isTouchDevice && onEditMobileHud && (
                  <button
                    type="button"
                    onClick={onEditMobileHud}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5EEAD4]/50 bg-[#0F766E]/25 px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#5EEAD4] hover:bg-[#0F766E] hover:text-white"
                  >
                    <Gamepad2 className="h-4 w-4" />
                    Customize Controls Position
                  </button>
                )}

                <div className="space-y-2 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between">
                    <p className="font-bold uppercase tracking-wider text-white/80">
                      PC Keybinds (Click to Rebind)
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ ...settings, keybinds: { ...DEFAULT_KEYBINDS } })
                      }
                      className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold uppercase text-[#5EEAD4] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Defaults
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {KEYBIND_LABELS.map(({ action, label }) => {
                      const waiting = rebindingAction === action;
                      return (
                        <div
                          key={action}
                          className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3.5 py-2"
                        >
                          <span className="text-white/85">{label}</span>
                          <button
                            type="button"
                            onClick={() => setRebindingAction(waiting ? null : action)}
                            className={cn(
                              "min-w-20 cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors",
                              waiting
                                ? "border-[#5EEAD4] bg-[#0F766E] text-white"
                                : "border-white/25 bg-black/40 text-[#5EEAD4] hover:border-[#5EEAD4]"
                            )}
                          >
                            {waiting ? "Press key..." : formatKeyCode(settings.keybinds[action])}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "graphics" && (
              <div className="space-y-4">
                <p className="font-bold uppercase tracking-wider text-white/75">
                  Quality Preset
                </p>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: "low",
                        title: "Low",
                        desc: "Best battery & older laptops (no shadows/reflections)",
                      },
                      {
                        id: "balanced",
                        title: "Balanced",
                        desc: "Recommended 60 FPS with soft shadows & clean lighting",
                      },
                      {
                        id: "high",
                        title: "High",
                        desc: "Sharpest resolution + studio reflections + full shadows",
                      },
                    ] as Array<{ id: GraphicsPreset; title: string; desc: string }>
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onChange({ ...settings, graphics: g.id })}
                      className={cn(
                        "cursor-pointer rounded-xl border p-4 text-start transition-colors",
                        settings.graphics === g.id
                          ? "border-[#14B8A6] bg-[#0F766E]/25 text-white"
                          : "border-white/15 bg-white/5 text-white/75 hover:border-white/40"
                      )}
                    >
                      <p className="font-bold uppercase tracking-wider text-[#5EEAD4]">
                        {g.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-white/70">
                        {g.desc}
                      </p>
                    </button>
                  ))}
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/15 bg-white/5 p-3.5">
                  <span className="font-semibold text-white/90">
                    Show floating participant name tags
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.showNameTags}
                    onChange={(e) =>
                      onChange({ ...settings, showNameTags: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0F766E]"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-white/10 px-6 py-3.5">
            <button
              type="button"
              onClick={onResume}
              className="min-h-10 cursor-pointer rounded-lg bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#14B8A6]"
            >
              Done & Resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ColorRow({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: Array<{ label: string; hex: string }>;
  value: string;
  onPick: (hex: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 font-bold uppercase tracking-wider text-white/70">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.hex}
            type="button"
            onClick={() => onPick(opt.hex)}
            title={opt.label}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all",
              value.toLowerCase() === opt.hex.toLowerCase()
                ? "border-[#5EEAD4] bg-white/15 text-white"
                : "border-white/15 bg-white/5 text-white/70 hover:border-white/40"
            )}
          >
            <span
              className="h-3.5 w-3.5 rounded-full border border-white/40"
              style={{ backgroundColor: opt.hex }}
            />
            <span>{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
