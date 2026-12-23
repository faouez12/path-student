"use client";

import { ArrowRight, Lock, Plus, Users, X } from "lucide-react";
import { useState } from "react";
import { io } from "socket.io-client";
import { AuthPromptModal } from "@/components/ui/auth-prompt-modal";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";

function resolveSocketUrl(): string {
  if (process.env.NEXT_PUBLIC_MEET_SOCKET_URL) {
    return process.env.NEXT_PUBLIC_MEET_SOCKET_URL;
  }
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:3002`;
  }
  return "http://localhost:3002";
}

function slugifyRoom(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Clean Skill Bridge 3D Rooms Lobby (/rooms):
 * Just 2 actions: Create Room (popup with Room Name + Password; signed-in account is Owner)
 * and Join Room (verify room exists + password if private).
 */
export function RoomsLobbyView() {
  const router = useRouter();
  const { data: session, refetch: refetchSession } = useSession();

  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Create popup state
  const [roomName, setRoomName] = useState("");
  const [roomPassword, setRoomPassword] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Join form state
  const [joinCode, setJoinCode] = useState("");
  const [joinPassword, setJoinPassword] = useState("");
  const [needsPasswordFor, setNeedsPasswordFor] = useState<{
    code: string;
    name: string;
  } | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  function openCreatePopup() {
    if (!session?.user) {
      setAuthOpen(true);
      return;
    }
    setCreateError(null);
    setCreateOpen(true);
  }

  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    const cleanName = roomName.trim();
    const code = slugifyRoom(cleanName);
    if (!cleanName || !code) {
      setCreateError("Please enter a valid room name.");
      return;
    }

    const password = roomPassword.trim();
    setCreating(true);

    const socket = io(resolveSocketUrl(), {
      transports: ["websocket", "polling"],
      timeout: 6000,
    });

    socket.on("connect_error", () => {
      setCreating(false);
      setCreateError("Could not reach the room server. Please try again.");
      socket.disconnect();
    });

    socket.on("connect", () => {
      socket.emit(
        "create-room",
        {
          name: cleanName,
          code,
          isPrivate: Boolean(password),
          password: password || null,
          ownerName: session?.user?.name || "Owner",
        },
        (res: { ok?: boolean; code?: string; message?: string }) => {
          setCreating(false);
          socket.disconnect();
          if (!res?.ok || !res.code) {
            setCreateError(res?.message || "Room name already exists. Try another name.");
            return;
          }
          if (password) {
            try {
              window.sessionStorage.setItem(`room-pass:${res.code}`, password);
            } catch {
              // Ignore storage errors
            }
          }
          setCreateOpen(false);
          router.push(`/rooms/${res.code}`);
        }
      );
    });
  }

  function handleJoinSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      setAuthOpen(true);
      return;
    }
    setJoinError(null);
    const code = slugifyRoom(joinCode);
    if (!code) {
      setJoinError("Please enter the room name or code.");
      return;
    }

    if (needsPasswordFor && needsPasswordFor.code === code) {
      if (!joinPassword.trim()) {
        setJoinError("Please enter the room password.");
        return;
      }
      try {
        window.sessionStorage.setItem(`room-pass:${code}`, joinPassword.trim());
      } catch {
        // Ignore
      }
      router.push(`/rooms/${code}`);
      return;
    }

    setChecking(true);
    const socket = io(resolveSocketUrl(), {
      transports: ["websocket", "polling"],
      timeout: 6000,
    });

    socket.on("connect_error", () => {
      setChecking(false);
      setJoinError("Could not reach the room server. Please try again.");
      socket.disconnect();
    });

    socket.on("connect", () => {
      socket.emit(
        "check-room",
        { code },
        (res: { exists?: boolean; code?: string; name?: string; isPrivate?: boolean }) => {
          setChecking(false);
          socket.disconnect();
          if (!res?.exists) {
            setNeedsPasswordFor(null);
            setJoinError(`Room "${code}" does not exist. Check the name or create it.`);
            return;
          }
          if (res.isPrivate) {
            setNeedsPasswordFor({ code: res.code || code, name: res.name || code });
            setJoinError(null);
            return;
          }
          router.push(`/rooms/${res.code || code}`);
        }
      );
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="border-b border-[#111315]/15 pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Skill Bridge · 3D Virtual Rooms</span>
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.95] tracking-[-0.025em] text-[#111315] sm:text-6xl">
          Create or Join a Room
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#111315]/75 sm:text-base">
          Start a private or open 3D meeting room with your account as owner, or enter an existing room name and password to join friends.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Create Room Card */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-[#111315]/15 bg-white p-7 shadow-sm">
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0F766E]">
              Owner
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
              Create a Room
            </h2>
            <p className="text-sm text-[#111315]/70">
              Choose a room name and set a password. Your signed-in account is automatically the room owner.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreatePopup}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#111315]"
          >
            <Plus className="h-4 w-4" />
            <span>Create Room</span>
          </button>
        </section>

        {/* Join Room Card */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-[#111315] p-7 text-[#F8F7F4] shadow-sm">
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
              Participant
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              Join a Room
            </h2>
            <p className="text-sm text-white/70">
              Enter the exact room name shared by the owner.
            </p>
          </div>

          <form onSubmit={handleJoinSubmit} className="space-y-3">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value);
                setJoinError(null);
                setNeedsPasswordFor(null);
              }}
              placeholder="Room name..."
              className="h-11 w-full rounded-lg border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#5EEAD4]"
            />

            {needsPasswordFor && (
              <div className="space-y-1">
                <label className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                  <Lock className="h-3 w-3" /> Password for &ldquo;{needsPasswordFor.name}&rdquo;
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
                  className="h-11 w-full rounded-lg border border-[#5EEAD4]/50 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/45 outline-none focus:border-[#5EEAD4]"
                />
              </div>
            )}

            {joinError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {joinError}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/25 bg-transparent px-5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-white hover:text-[#111315] disabled:opacity-50"
            >
              <span>
                {checking
                  ? "Checking..."
                  : needsPasswordFor
                    ? "Enter Room"
                    : "Join Room"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>

      {/* Create Room Pop-Up Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create Room"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#111315]/75 p-4 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md space-y-5 rounded-2xl border border-white/15 bg-[#111315] p-6 text-[#F8F7F4] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#5EEAD4]">
                  Owner: {session?.user?.name || "You"}
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
                  Create New Room
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-white/70">
                  Room Name *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={roomName}
                  onChange={(e) => {
                    setRoomName(e.target.value);
                    setCreateError(null);
                  }}
                  placeholder="e.g. React Study Group"
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-white/70">
                  Room Password (optional)
                </label>
                <input
                  type="password"
                  value={roomPassword}
                  onChange={(e) => {
                    setRoomPassword(e.target.value);
                    setCreateError(null);
                  }}
                  placeholder="Leave blank for open room..."
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                />
              </div>
            </div>

            {createError && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {createError}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="flex-1 cursor-pointer rounded-xl border border-white/20 py-2.5 text-xs font-bold uppercase tracking-wider text-white/80 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="flex-1 cursor-pointer rounded-xl bg-[#0F766E] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078] disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create & Enter"}
              </button>
            </div>
          </form>
        </div>
      )}

      <AuthPromptModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title="Sign in to use 3D Rooms"
        subtitle="Sign in with your Skill Bridge account or Google to create or join a room."
        onSuccess={() => {
          void refetchSession();
        }}
      />
    </div>
  );
}
