"use client";

import { ArrowRight, Plus, Users } from "lucide-react";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const AVATAR_COLORS = [
  { name: "Emerald", hex: "#0F766E" },
  { name: "Charcoal", hex: "#1F2937" },
  { name: "Cobalt", hex: "#2563EB" },
  { name: "Amber", hex: "#D97706" },
  { name: "Coral", hex: "#E11D48" },
  { name: "Slate", hex: "#475569" },
];

const MEETING_TYPES = [
  { id: "study", label: "Study Group" },
  { id: "pfe", label: "PFE Team" },
  { id: "networking", label: "Career Networking" },
  { id: "presentation", label: "Presentation" },
];

function randomRoomCode(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Clean Skill Bridge Virtual Rooms Lobby (/rooms):
 * Customize avatar name & color, then Create a new 8-seat 3D room or Join by code.
 */
export function RoomsLobbyView() {
  const router = useRouter();
  const { data: session } = useSession();

  const [displayName, setDisplayName] = useState(
    session?.user?.name || ""
  );
  const [avatarColor, setAvatarColor] = useState("#0F766E");
  const [meetingType, setMeetingType] = useState("study");
  const [joinCode, setJoinCode] = useState("");

  function goToRoom(roomId: string) {
    const cleanName = (displayName.trim() || session?.user?.name || "Student").slice(0, 32);
    const params = new URLSearchParams({
      name: cleanName,
      color: avatarColor,
      type: meetingType,
    });
    router.push(`/rooms/${roomId}?${params.toString()}`);
  }

  function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = joinCode.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!cleaned) return;
    goToRoom(cleaned);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="border-b border-[#111315]/15 pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Skill Bridge · 3D Virtual Rooms</span>
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#111315] sm:text-6xl">
          Meet Inside a Real 3D Room
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#111315]/75 sm:text-base">
          Walk around with your avatar, sit at the 8-seat meeting table, share your screen on the wall TV, raise your hand, and talk with optional webcam.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Avatar & Room Settings */}
        <section className="space-y-5 rounded-2xl border border-[#111315]/15 bg-white p-6 lg:col-span-7">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            1. Customize Your Avatar
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#111315]/75">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={session?.user?.name || "Enter your name..."}
              className="h-11 w-full rounded-lg border border-[#111315]/20 bg-[#F8F7F4] px-3.5 text-sm text-[#111315] outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#111315]/75">
              Avatar Color
            </p>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAvatarColor(c.hex)}
                  aria-label={c.name}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                    avatarColor === c.hex
                      ? "border-[#111315] bg-[#111315] text-white"
                      : "border-[#111315]/15 bg-[#F8F7F4] text-[#111315] hover:border-[#0F766E]"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#111315]/75">
              Meeting Purpose
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MEETING_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMeetingType(t.id)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors",
                    meetingType === t.id
                      ? "border-[#0F766E] bg-[#0F766E] text-white"
                      : "border-[#111315]/15 bg-[#F8F7F4] text-[#111315] hover:border-[#0F766E]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Create or Join */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-[#111315] p-6 text-[#F8F7F4] lg:col-span-5">
          <div className="space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              2. Enter a Room
            </h2>
            <button
              type="button"
              onClick={() => goToRoom(randomRoomCode())}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#14B8A6]"
            >
              <Plus className="h-4 w-4" />
              <span>Create New Room</span>
            </button>

            <div className="flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
                Or Join
              </span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            <form onSubmit={handleJoinSubmit} className="space-y-2.5">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Enter room code (e.g. a7k2m9)"
                className="h-11 w-full rounded-lg border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#5EEAD4]"
              />
              <button
                type="submit"
                disabled={!joinCode.trim()}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-transparent px-5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-white hover:text-[#111315] disabled:opacity-40"
              >
                <span>Join Room</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-[11px] leading-relaxed text-white/70">
            <strong className="text-[#5EEAD4]">Controls:</strong> `WASD` / Arrows to walk · Click any chair to sit · Press <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">V</kbd> for 3rd/1st person · <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">H</kbd> to raise hand.
          </div>
        </section>
      </div>
    </div>
  );
}
