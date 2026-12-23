"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  PhoneOff,
  Send,
  Settings,
  User,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { getRoomAtPosition, type CampusRegion } from "./campus-layout";
import type {
  CameraMode,
  ChairSeat,
  MobileInputState,
  NearbyInteraction,
  RemotePeerState,
  RoomId,
} from "./MeetingRoomScene";
import { RoomHubModal } from "./RoomHubModal";
import { RoomPauseMenu } from "./RoomPauseMenu";
import {
  formatKeyCode,
  loadRoomSettings,
  type RoomSettings,
  saveRoomSettings,
} from "./room-settings";

const MeetingRoomScene = dynamic(
  () => import("./MeetingRoomScene").then((m) => m.MeetingRoomScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#E9E7E0] text-sm font-bold uppercase tracking-widest text-[#111315]">
        Loading Skill Bridge 3D Campus...
      </div>
    ),
  }
);

type ChatMessage = {
  id: string;
  sender: string;
  text: string;
  time: string;
};

const SOCKET_URL =
  process.env.NEXT_PUBLIC_MEET_SOCKET_URL || "http://localhost:3002";

/**
 * Full-screen 3-Room Virtual Campus client:
 * - Natural FPS movement (ZQSD / WASD / Arrows) + Left-click mouse look / Right-click release
 * - Smart [TAB] context interaction (Sit / Stand, Share Screen on nearby TV, Open / Close Doors)
 * - Upgraded articulated avatars + procedural PBR wood/terrazzo/lighting
 */
export function VirtualRoomClient({ roomId }: { roomId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const fallbackName =
    searchParams.get("name")?.trim() || session?.user?.name || "Guest Student";
  const fallbackColor = searchParams.get("color")?.trim() || "#0F766E";

  const [settings, setSettings] = useState<RoomSettings>(() =>
    loadRoomSettings(fallbackName, fallbackColor)
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = settings.displayName || fallbackName;
  const userColor = settings.avatar.jacketColor || fallbackColor;

  function updateSettings(next: RoomSettings) {
    setSettings(next);
    saveRoomSettings(next);
  }

  const [cameraMode, setCameraMode] = useState<CameraMode>("third");
  const [seatedChair, setSeatedChair] = useState<ChairSeat | null>(null);
  const [openDoors, setOpenDoors] = useState<Record<RoomId, boolean>>({
    boardroom: true,
    study: true,
    interview: false,
  });
  const [lockedDoors, setLockedDoors] = useState<Record<RoomId, boolean>>({
    boardroom: false,
    study: false,
    interview: false,
  });
  const [localRegion, setLocalRegion] = useState<CampusRegion>("hall");
  const [hubOpen, setHubOpen] = useState(false);
  const [nearby, setNearby] = useState<NearbyInteraction>(null);
  const [handRaised, setHandRaised] = useState(false);

  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [activeScreenRoom, setActiveScreenRoom] = useState<RoomId | null>(null);
  const [camStream, setCamStream] = useState<MediaStream | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);

  const [remotePeers, setRemotePeers] = useState<RemotePeerState[]>([]);
  const [multiplayerStatus, setMultiplayerStatus] = useState<
    "connecting" | "live" | "solo"
  >("connecting");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "Skill Bridge",
      text: `Welcome to the 3-Room Campus (${roomId})! Use ZQSD / WASD to walk, Left-click to look, and press TAB near any chair, door, or TV screen to interact.`,
      time: "Now",
    },
  ]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mouseLocked, setMouseLocked] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const selfVideoRef = useRef<HTMLVideoElement | null>(null);
  const mobileInputRef = useRef<MobileInputState>({ moveX: 0, moveY: 0 });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyOrigin = useRef<{ x: number; y: number; id: number } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleScreenShare = useCallback(
    async (targetRoom: RoomId = "boardroom") => {
      if (screenStream && activeScreenRoom === targetRoom) {
        screenStream.getTracks().forEach((t) => t.stop());
        setScreenStream(null);
        setActiveScreenRoom(null);
        showToast("Stopped screen sharing");
        return;
      }
      if (screenStream) {
        setActiveScreenRoom(targetRoom);
        showToast(`Moved screen share to ${targetRoom} TV`);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        stream.getVideoTracks()[0]?.addEventListener("ended", () => {
          setScreenStream(null);
          setActiveScreenRoom(null);
        });
        setScreenStream(stream);
        setActiveScreenRoom(targetRoom);
        showToast(`Sharing on ${targetRoom} TV!`);
      } catch {
        // User canceled share picker
      }
    },
    [activeScreenRoom, screenStream, showToast]
  );

  const toggleRoomLock = useCallback(
    (targetRoom: RoomId) => {
      setLockedDoors((prev) => {
        const nextLocked = !prev[targetRoom];
        setOpenDoors((d) => ({ ...d, [targetRoom]: !nextLocked }));
        socketRef.current?.emit("room-lock", { roomId: targetRoom, locked: nextLocked });
        showToast(
          nextLocked
            ? `${targetRoom} door closed & locked`
            : `${targetRoom} door unlocked & opened`
        );
        return { ...prev, [targetRoom]: nextLocked };
      });
    },
    [showToast]
  );

  const triggerNearbyInteraction = useCallback(() => {
    if (!nearby) return;
    if (nearby.type === "stand") {
      setSeatedChair(null);
      showToast("Standing up");
    } else if (nearby.type === "chair") {
      setSeatedChair(nearby.chair);
      showToast(`Seated · ${nearby.chair.label}`);
    } else if (nearby.type === "button") {
      toggleRoomLock(nearby.roomId);
    } else if (nearby.type === "hub") {
      if (document.pointerLockElement) document.exitPointerLock?.();
      setHubOpen(true);
    } else if (nearby.type === "career") {
      if (document.pointerLockElement) document.exitPointerLock?.();
      router.push("/jobs");
    } else if (nearby.type === "door") {
      const isInside = localRegion === nearby.doorId;
      if (lockedDoors[nearby.doorId] && !isInside) {
        showToast("Room is locked — in session");
        return;
      }
      if (lockedDoors[nearby.doorId] && isInside) {
        toggleRoomLock(nearby.doorId);
        return;
      }
      setOpenDoors((prev) => {
        const nextOpen = !prev[nearby.doorId];
        showToast(`${nextOpen ? "Opened" : "Closed"} ${nearby.doorId} door`);
        return { ...prev, [nearby.doorId]: nextOpen };
      });
    } else if (nearby.type === "tv") {
      void toggleScreenShare(nearby.roomId);
    }
  }, [localRegion, lockedDoors, nearby, router, showToast, toggleRoomLock, toggleScreenShare]);

  // Keyboard shortcuts: Esc = Close modal / Pause Menu, customizable Interact / Raise Hand / Camera
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hubOpen) {
        if (e.code === "Escape") {
          e.preventDefault();
          setHubOpen(false);
        }
        return;
      }
      if (menuOpen) {
        if (e.code === "Escape") {
          e.preventDefault();
          setMenuOpen(false);
        }
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.code === "Escape") {
        e.preventDefault();
        setMenuOpen(true);
      } else if (e.code === settings.keybinds.interact) {
        e.preventDefault();
        triggerNearbyInteraction();
      } else if (e.code === settings.keybinds.camera) {
        setCameraMode((m) => (m === "third" ? "first" : "third"));
      } else if (e.code === settings.keybinds.raiseHand) {
        setHandRaised((h) => !h);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hubOpen, menuOpen, settings.keybinds, triggerNearbyInteraction]);

  // Socket.io multiplayer connection (gracefully falls back to solo preview)
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 2,
      timeout: 2500,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setMultiplayerStatus("live");
      socket.emit("join", roomId);
    });
    socket.on("connect_error", () => setMultiplayerStatus("solo"));
    socket.on("joined-room", (joined: string | false) => {
      if (!joined) socket.emit("join");
    });

    socket.on("all-users", (all: Record<string, RemotePeerState>) => {
      const list: RemotePeerState[] = Object.entries(all || {}).map(([id, data]) => {
        const position: [number, number, number] =
          Array.isArray(data?.position) && data.position.length === 3
            ? [Number(data.position[0]), Number(data.position[1]), Number(data.position[2])]
            : [0, 0, 4.5];
        return {
          id,
          name: data?.name || "Participant",
          color: data?.color || "#3B82F6",
          position,
          rotationY: typeof data?.rotationY === "number" ? data.rotationY : 0,
          isSitting: Boolean(data?.isSitting),
          handRaised: Boolean(data?.handRaised),
          isSpeaking: Boolean(data?.isSpeaking),
        };
      });
      setRemotePeers(list);
    });

    socket.on("user-disconnected", ({ socketId }: { socketId: string }) => {
      setRemotePeers((prev) => prev.filter((p) => p.id !== socketId));
    });

    socket.on(
      "room-lock",
      (payload: { roomId?: RoomId; locked?: boolean }) => {
        if (!payload?.roomId || typeof payload.locked !== "boolean") return;
        const target = payload.roomId;
        const locked = payload.locked;
        setLockedDoors((prev) => ({ ...prev, [target]: locked }));
        setOpenDoors((prev) => ({ ...prev, [target]: !locked }));
      }
    );

    const pollTimer = window.setInterval(() => {
      if (socket.connected) socket.emit("get-all-users");
    }, 250);

    return () => {
      window.clearInterval(pollTimer);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [roomId]);

  const roomOccupancy = useMemo<Record<RoomId, number>>(() => {
    const counts: Record<RoomId, number> = { boardroom: 0, study: 0, interview: 0 };
    if (localRegion !== "hall") counts[localRegion] += 1;
    for (const peer of remotePeers) {
      const reg = getRoomAtPosition(peer.position[0], peer.position[2]);
      if (reg !== "hall") counts[reg] += 1;
    }
    return counts;
  }, [localRegion, remotePeers]);

  const broadcastState = useCallback(
    (pos: [number, number, number], rotY: number, isSitting: boolean) => {
      const reg = getRoomAtPosition(pos[0], pos[2]);
      setLocalRegion((prev) => (prev === reg ? prev : reg));
      const socket = socketRef.current;
      if (socket && socket.connected) {
        socket.emit("user-model", {
          name: userName,
          color: userColor,
          avatar: settings.avatar,
          position: pos,
          rotationY: rotY,
          isSitting,
          handRaised,
          isSpeaking,
        });
      }
    },
    [handRaised, isSpeaking, settings.avatar, userColor, userName]
  );

  useEffect(() => {
    return () => {
      micStream?.getTracks().forEach((t) => t.stop());
      camStream?.getTracks().forEach((t) => t.stop());
      screenStream?.getTracks().forEach((t) => t.stop());
    };
  }, [camStream, micStream, screenStream]);

  useEffect(() => {
    if (selfVideoRef.current) selfVideoRef.current.srcObject = camStream;
  }, [camStream]);

  async function toggleMic() {
    if (micOn && micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      setMicStream(null);
      setMicOn(false);
      setIsSpeaking(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicStream(stream);
      setMicOn(true);
      setIsSpeaking(true);
      showToast("Microphone live");
    } catch {
      showToast("Microphone permission denied");
    }
  }

  async function toggleCam() {
    if (camOn && camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      setCamStream(null);
      setCamOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCamStream(stream);
      setCamOn(true);
    } catch {
      showToast("Camera permission denied");
    }
  }

  async function copyRoomInvite() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      showToast(`Room code: ${roomId}`);
    }
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        sender: userName,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setChatInput("");
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#E9E7E0] text-[#111315]">
      <MeetingRoomScene
        userName={userName}
        userColor={userColor}
        settings={settings}
        menuOpen={menuOpen || hubOpen}
        cameraMode={cameraMode}
        handRaised={handRaised}
        isSpeaking={isSpeaking}
        seatedChair={seatedChair}
        openDoors={openDoors}
        lockedDoors={lockedDoors}
        roomOccupancy={roomOccupancy}
        activeScreenRoom={activeScreenRoom}
        nearbyInteraction={nearby}
        remotePeers={remotePeers}
        screenStream={screenStream}
        mobileInputRef={mobileInputRef}
        onSelectChair={(seat) => {
          setSeatedChair(seat);
          showToast(`Seated · ${seat.label}`);
        }}
        onToggleRoomLock={toggleRoomLock}
        onMoveBroadcast={broadcastState}
        onPointerLockChange={setMouseLocked}
        onNearbyChange={setNearby}
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/25 bg-[#111315]/88 px-4 py-2 text-xs text-[#F8F7F4] shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={() => router.push("/rooms")}
            className="cursor-pointer text-[#F8F7F4]/75 hover:text-[#5EEAD4]"
            aria-label="Back to Rooms Lobby"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="font-[family-name:var(--font-display)] font-bold uppercase tracking-wider">
            Campus · {roomId}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
              multiplayerStatus === "live"
                ? "bg-[#0F766E] text-white"
                : "bg-white/15 text-white/80"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {multiplayerStatus === "live"
              ? `Live · ${remotePeers.length + 1}/8`
              : "Solo Preview"}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={copyRoomInvite}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#111315]/88 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg backdrop-blur-md hover:bg-[#0F766E]"
          >
            {copiedCode ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copy Invite</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open Room Settings & Menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#111315]/88 text-white shadow-lg backdrop-blur-md hover:border-[#5EEAD4] hover:bg-[#0F766E]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Subtle center dot when pointer locked */}
      {mouseLocked && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 ring-1 ring-[#111315]/60" />
      )}

      {/* Smart Context Interaction Prompt (shows key badge on PC, clean "Interact" pill on phone!) */}
      {nearby && !menuOpen && !hubOpen && (
        <button
          type="button"
          onClick={triggerNearbyInteraction}
          className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full border border-[#5EEAD4]/60 bg-[#111315]/92 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-2xl backdrop-blur-md active:scale-95"
        >
          <kbd className="hidden rounded bg-[#0F766E] px-2 py-0.5 font-mono text-[11px] text-white md:inline">
            {formatKeyCode(settings.keybinds.interact)}
          </kbd>
          <span className="rounded bg-[#0F766E] px-2 py-0.5 text-[10px] text-white md:hidden">
            Interact
          </span>
          <span>{nearby.label}</span>
        </button>
      )}

      {/* Mobile Virtual Game Joystick (visible on touch/small screens) */}
      <div
        aria-label="Movement joystick"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          joyOrigin.current = { x: t.clientX, y: t.clientY, id: t.identifier };
        }}
        onTouchMove={(e) => {
          const orig = joyOrigin.current;
          if (!orig) return;
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i]!;
            if (t.identifier === orig.id) {
              const maxR = 36;
              const rawX = t.clientX - orig.x;
              const rawY = t.clientY - orig.y;
              const dist = Math.hypot(rawX, rawY);
              const clamped = Math.min(dist, maxR);
              const angle = Math.atan2(rawY, rawX);
              const dx = Math.cos(angle) * clamped;
              const dy = Math.sin(angle) * clamped;
              setJoyKnob({ x: dx, y: dy });
              mobileInputRef.current.moveX = dx / maxR;
              mobileInputRef.current.moveY = -dy / maxR;
              break;
            }
          }
        }}
        onTouchEnd={() => {
          joyOrigin.current = null;
          setJoyKnob({ x: 0, y: 0 });
          mobileInputRef.current.moveX = 0;
          mobileInputRef.current.moveY = 0;
        }}
        onTouchCancel={() => {
          joyOrigin.current = null;
          setJoyKnob({ x: 0, y: 0 });
          mobileInputRef.current.moveX = 0;
          mobileInputRef.current.moveY = 0;
        }}
        className="fixed bottom-24 left-4 z-30 flex h-24 w-24 touch-none items-center justify-center rounded-full border-2 border-white/30 bg-[#111315]/55 backdrop-blur-md md:hidden"
      >
        <div
          style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
          className="h-10 w-10 rounded-full border border-white/60 bg-[#0F766E]/90 shadow-lg"
        />
      </div>

      {/* Compact Control Hint Pill (desktop only) */}
      <div className="pointer-events-none absolute bottom-24 left-4 z-10 hidden rounded-full bg-[#111315]/75 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/85 backdrop-blur-sm md:block">
        {mouseLocked
          ? "Right-click / Esc: Release mouse · ZQSD Move · A Hand · TAB Interact"
          : "Left-click: Look around · Z/Q/S/D Move · A Hand · TAB Interact · V Camera"}
      </div>

      {/* Self Webcam PIP */}
      {camOn && (
        <div className="absolute right-4 top-20 z-20 w-44 overflow-hidden rounded-xl border-2 border-[#0F766E] bg-[#111315] shadow-xl">
          <video
            ref={selfVideoRef}
            autoPlay
            muted
            playsInline
            className="aspect-video w-full -scale-x-100 object-cover"
          />
          <p className="bg-[#111315] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/85">
            {userName} (You)
          </p>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-full bg-[#111315] px-4 py-2 text-xs font-bold text-[#5EEAD4] shadow-xl">
          {toast}
        </div>
      )}

      {/* In-Room Chat Drawer */}
      {chatOpen && (
        <aside className="absolute bottom-24 right-4 z-30 flex h-80 w-80 flex-col overflow-hidden rounded-2xl border border-[#111315]/15 bg-white/95 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[#111315]/10 bg-[#111315] px-4 py-2.5 text-white">
            <span className="text-xs font-bold uppercase tracking-wider">Room Chat</span>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="cursor-pointer text-white/70 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className="rounded-lg bg-[#F8F7F4] p-2.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#0F766E]">
                  <span>{m.sender}</span>
                  <span className="font-mono text-[#111315]/45">{m.time}</span>
                </div>
                <p className="mt-1 text-[#111315]/85">{m.text}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={handleSendChat}
            className="flex items-center gap-2 border-t border-[#111315]/10 p-2.5"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 rounded-lg border border-[#111315]/20 px-2.5 py-1.5 text-xs outline-none focus:border-[#0F766E]"
            />
            <button
              type="submit"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0F766E] text-white hover:bg-[#111315]"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </aside>
      )}

      {/* Floating Control Dock */}
      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#111315]/92 px-4 py-2.5 text-white shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={toggleMic}
          title="Microphone"
          className={cn(
            "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors",
            micOn ? "bg-[#0F766E] text-white" : "bg-white/10 hover:bg-white/20"
          )}
        >
          {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={toggleCam}
          title="Webcam"
          className={cn(
            "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors",
            camOn ? "bg-[#0F766E] text-white" : "bg-white/10 hover:bg-white/20"
          )}
        >
          {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => void toggleScreenShare(activeScreenRoom ?? "boardroom")}
          title="Share Screen on TV"
          className={cn(
            "flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold uppercase tracking-wider transition-colors",
            screenStream ? "bg-[#0F766E] text-white" : "bg-white/10 hover:bg-white/20"
          )}
        >
          {screenStream ? <MonitorOff className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
          <span className="hidden sm:inline">{screenStream ? "Stop Share" : "Share TV"}</span>
        </button>

        <button
          type="button"
          onClick={() => setHandRaised((h) => !h)}
          title="Raise Hand (A)"
          className={cn(
            "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors",
            handRaised ? "bg-amber-500 text-[#111315]" : "bg-white/10 hover:bg-white/20"
          )}
        >
          <Hand className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setCameraMode((m) => (m === "third" ? "first" : "third"))}
          title="Switch 3rd / 1st Person Camera (V)"
          className="flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-xs font-bold uppercase tracking-wider hover:bg-white/20"
        >
          {cameraMode === "third" ? <User className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span className="hidden sm:inline">{cameraMode === "third" ? "3rd" : "1st"}</span>
        </button>

        <button
          type="button"
          onClick={() => setChatOpen((o) => !o)}
          title="Room Chat"
          className={cn(
            "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors",
            chatOpen ? "bg-[#0F766E] text-white" : "bg-white/10 hover:bg-white/20"
          )}
        >
          <MessageSquare className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => router.push("/rooms")}
          title="Leave Room"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-700"
        >
          <PhoneOff className="h-4 w-4" />
        </button>
      </div>
      {hubOpen && (
        <RoomHubModal currentRoomId={roomId} onClose={() => setHubOpen(false)} />
      )}
      {menuOpen && (
        <RoomPauseMenu
          open={menuOpen}
          settings={settings}
          onChange={updateSettings}
          onResume={() => setMenuOpen(false)}
          onLeave={() => router.push("/rooms")}
        />
      )}
    </div>
  );
}
