"use client";

import { ArrowRight, Check, Copy, DoorOpen, Globe, Lock, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type PublicRoomInfo = {
  code: string;
  name: string;
  count: number;
  permanent?: boolean;
};

function slugifyRoom(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeShortCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/**
 * Interactive Room Hub Modal opened from the 3D Kiosk in the Center Hall.
 * - Create Room: Name, editable short Code, Public / Private toggle + optional Password.
 * - Join Room: Verifies existence first via Socket.io (prevents empty ghost rooms!),
 *   prompts for Password when private, and displays clear inline errors.
 */
export function RoomHubModal({
  currentRoomId,
  socket,
  onClose,
}: {
  currentRoomId: string;
  socket?: Socket | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"join" | "create">("join");

  // Create form
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomCode, setNewRoomCode] = useState(() => makeShortCode());
  const [isPrivate, setIsPrivate] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Join form
  const [joinCode, setJoinCode] = useState("");
  const [joinPassword, setJoinPassword] = useState("");
  const [needsPasswordFor, setNeedsPasswordFor] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  // Public directory
  const [publicRooms, setPublicRooms] = useState<PublicRoomInfo[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!socket || !socket.connected) return;
    socket.emit("list-public-rooms", (list: PublicRoomInfo[]) => {
      if (Array.isArray(list)) setPublicRooms(list);
    });
  }, [socket]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const name = newRoomName.trim();
    const code = slugifyRoom(newRoomCode);
    if (!name) {
      setCreateError("Please enter a room name.");
      return;
    }
    if (!code) {
      setCreateError("Please enter a valid room code.");
      return;
    }
    if (isPrivate && !newPassword.trim()) {
      setCreateError("Please set a password for a private room.");
      return;
    }

    if (!socket || !socket.connected) {
      setCreateError("Room server is reconnecting. Please try again in a second.");
      return;
    }

    setCreating(true);
    socket.emit(
      "create-room",
      {
        name,
        code,
        isPrivate,
        password: isPrivate ? newPassword.trim() : null,
      },
      (res: { ok?: boolean; code?: string; message?: string }) => {
        setCreating(false);
        if (!res?.ok || !res.code) {
          setCreateError(res?.message || "Could not create room. Try a different code.");
          return;
        }
        if (isPrivate && newPassword.trim()) {
          try {
            window.sessionStorage.setItem(`room-pass:${res.code}`, newPassword.trim());
          } catch {
            // Ignore storage errors
          }
        }
        onClose();
        router.push(`/rooms/${res.code}`);
      }
    );
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    const code = slugifyRoom(joinCode);
    if (!code) {
      setJoinError("Please enter a room code.");
      return;
    }
    if (!socket || !socket.connected) {
      setJoinError("Room server is reconnecting. Please try again in a second.");
      return;
    }

    // If we already know this room needs a password, verify it via join check
    if (needsPasswordFor && needsPasswordFor.code === code) {
      if (!joinPassword.trim()) {
        setJoinError("Please enter the room password.");
        return;
      }
      try {
        window.sessionStorage.setItem(`room-pass:${code}`, joinPassword.trim());
      } catch {
        // Ignore storage errors
      }
      onClose();
      router.push(`/rooms/${code}`);
      return;
    }

    setChecking(true);
    socket.emit(
      "check-room",
      { code },
      (res: { exists?: boolean; code?: string; name?: string; isPrivate?: boolean }) => {
        setChecking(false);
        if (!res?.exists) {
          setNeedsPasswordFor(null);
          setJoinError(`Room "${code}" not found. Check the code or create a new room.`);
          return;
        }
        if (res.isPrivate) {
          setNeedsPasswordFor({ code: res.code || code, name: res.name || code });
          setJoinError(null);
          return;
        }
        onClose();
        router.push(`/rooms/${res.code || code}`);
      }
    );
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures on plain http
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
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EEAD4]">
              Skill Bridge · Center Hall Kiosk
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
              Room Hub
            </h2>
            <p className="mt-1 text-xs text-white/60">
              Current room: <span className="font-mono text-[#5EEAD4]">{currentRoomId}</span>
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

        {/* Mode Tabs: Join / Create */}
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-white/5 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("join");
              setJoinError(null);
            }}
            className={cn(
              "cursor-pointer rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition",
              tab === "join" ? "bg-[#0F766E] text-white" : "text-white/65 hover:text-white"
            )}
          >
            Join Room
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("create");
              setCreateError(null);
            }}
            className={cn(
              "cursor-pointer rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition",
              tab === "create" ? "bg-[#0F766E] text-white" : "text-white/65 hover:text-white"
            )}
          >
            Create Room
          </button>
        </div>

        {tab === "join" ? (
          <div className="space-y-5">
            <form onSubmit={handleJoinSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-white/60">
                  Room Code
                </label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value);
                    setJoinError(null);
                    setNeedsPasswordFor(null);
                  }}
                  placeholder="e.g. main-campus or 4829"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                />
              </div>

              {needsPasswordFor && (
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                    Password for &ldquo;{needsPasswordFor.name}&rdquo;
                  </label>
                  <input
                    type="password"
                    autoFocus
                    value={joinPassword}
                    onChange={(e) => {
                      setJoinPassword(e.target.value);
                      setJoinError(null);
                    }}
                    placeholder="Enter room password..."
                    className="w-full rounded-xl border border-[#5EEAD4]/50 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                  />
                </div>
              )}

              {joinError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200">
                  {joinError}
                </p>
              )}

              <button
                type="submit"
                disabled={checking}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078] disabled:opacity-50"
              >
                {checking
                  ? "Checking..."
                  : needsPasswordFor
                    ? "Enter Private Room"
                    : "Join Room"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {publicRooms.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                  Live Public Rooms
                </p>
                <div className="max-h-40 space-y-2 overflow-y-auto">
                  {publicRooms.map((room) => {
                    const isHere = room.code === currentRoomId;
                    return (
                      <button
                        key={room.code}
                        type="button"
                        disabled={isHere}
                        onClick={() => {
                          onClose();
                          router.push(`/rooms/${room.code}`);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left transition hover:border-[#5EEAD4]/50 hover:bg-white/10 disabled:cursor-default disabled:opacity-55"
                      >
                        <div className="flex items-center gap-3">
                          <DoorOpen className="h-4 w-4 text-[#5EEAD4]" />
                          <div>
                            <p className="text-sm font-semibold text-white">{room.name}</p>
                            <p className="font-mono text-[10px] text-white/50">
                              Code: {room.code} · {room.count} online
                            </p>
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
            )}
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-white/60">
                Room Name
              </label>
              <input
                type="text"
                value={newRoomName}
                onChange={(e) => {
                  setNewRoomName(e.target.value);
                  setCreateError(null);
                }}
                placeholder="e.g. React Study Group"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-white/60">
                Room Code (Share with friends)
              </label>
              <input
                type="text"
                value={newRoomCode}
                onChange={(e) => {
                  setNewRoomCode(e.target.value);
                  setCreateError(null);
                }}
                placeholder="4829"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 font-mono text-sm text-[#5EEAD4] placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
              />
            </div>

            {/* Public vs Private toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPrivate(false);
                  setCreateError(null);
                }}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold uppercase tracking-wider transition",
                  !isPrivate
                    ? "border-[#5EEAD4] bg-[#0F766E]/30 text-[#5EEAD4]"
                    : "border-white/15 bg-white/5 text-white/60"
                )}
              >
                <Globe className="h-3.5 w-3.5" /> Public
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPrivate(true);
                  setCreateError(null);
                }}
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold uppercase tracking-wider transition",
                  isPrivate
                    ? "border-[#5EEAD4] bg-[#0F766E]/30 text-[#5EEAD4]"
                    : "border-white/15 bg-white/5 text-white/60"
                )}
              >
                <Lock className="h-3.5 w-3.5" /> Private
              </button>
            </div>

            {isPrivate && (
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                  Room Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setCreateError(null);
                  }}
                  placeholder="Set a password for joining..."
                  className="w-full rounded-xl border border-[#5EEAD4]/40 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                />
              </div>
            )}

            {createError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200">
                {createError}
              </p>
            )}

            <button
              type="submit"
              disabled={creating}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {creating ? "Creating..." : "Create & Enter Room"}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={handleCopyInvite}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold uppercase tracking-wider text-white/85 hover:bg-white/10"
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
  );
}
