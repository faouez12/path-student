"use client";

import { ArrowRight, Check, Copy, DoorOpen, Plus, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";

const PRESET_ROOMS = [
  { id: "study-hall", name: "Daily Study Hall", subtitle: "Open peer collaboration" },
  { id: "capstone-team", name: "Capstone Sprint Room", subtitle: "Project reviews & screen share" },
  { id: "mock-interviews", name: "Mock Interview Lounge", subtitle: "1-on-1 prep & feedback" },
];

function slugifyRoom(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Interactive Room Hub Modal opened from the 3D Kiosk in the Center Hall.
 * Lets students create a new campus room, join another room by code,
 * or copy the current room's invite link without leaving back to /rooms.
 */
export function RoomHubModal({
  currentRoomId,
  onClose,
}: {
  currentRoomId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [newRoomName, setNewRoomName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugifyRoom(newRoomName) || `room-${Date.now().toString(36).slice(-4)}`;
    onClose();
    router.push(`/rooms/${slug}`);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugifyRoom(joinCode);
    if (!slug) return;
    onClose();
    router.push(`/rooms/${slug}`);
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Room Hub"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#111315]/75 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#111315] p-6 text-[#F8F7F4] shadow-2xl">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EEAD4]">
              Skill Bridge · Center Hall Kiosk
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
              Room Hub
            </h2>
            <p className="mt-1 text-xs text-white/60">
              Current campus: <span className="font-mono text-[#5EEAD4]">{currentRoomId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Room Hub"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Create new room */}
          <form onSubmit={handleCreate} className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-white/60">
              Create a New Room
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="e.g. React Study Group"
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078]"
              >
                <Plus className="h-3.5 w-3.5" />
                Create
              </button>
            </div>
          </form>

          {/* Join by room code */}
          <form onSubmit={handleJoin} className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-white/60">
              Join by Room Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Enter room code or slug..."
                className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!slugifyRoom(joinCode)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Join <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

          {/* Quick preset rooms */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
              Campus Directory
            </p>
            <div className="grid gap-2">
              {PRESET_ROOMS.map((room) => {
                const isHere = room.id === currentRoomId;
                return (
                  <button
                    key={room.id}
                    type="button"
                    disabled={isHere}
                    onClick={() => {
                      onClose();
                      router.push(`/rooms/${room.id}`);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left transition hover:border-[#5EEAD4]/50 hover:bg-white/10 disabled:cursor-default disabled:opacity-55"
                  >
                    <div className="flex items-center gap-3">
                      <DoorOpen className="h-4 w-4 text-[#5EEAD4]" />
                      <div>
                        <p className="text-sm font-semibold text-white">{room.name}</p>
                        <p className="text-[11px] text-white/50">{room.subtitle}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                      {isHere ? "Here" : "Enter →"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Copy invite link */}
          <button
            type="button"
            onClick={handleCopyInvite}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold uppercase tracking-wider text-white/85 hover:bg-white/10"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#5EEAD4]" /> Invite Link Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Current Room Invite Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
