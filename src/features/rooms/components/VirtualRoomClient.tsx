"use client";

import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  Hand,
  Lock,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  Monitor,
  MonitorOff,
  PhoneOff,
  RotateCw,
  Send,
  Settings,
  SlidersHorizontal,
  User,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { io, type Socket } from "socket.io-client";
import { useRouter } from "@/i18n/navigation";
import { useSession } from "@/lib/auth-client";
import { AuthPromptModal } from "@/components/ui/auth-prompt-modal";
import { cn } from "@/lib/utils";
import { useSpatialAudio } from "../hooks/useSpatialAudio";
import { useWebRTCMesh } from "../hooks/useWebRTCMesh";
import { getAcousticZoneBadge } from "../lib/audio-routing";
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
  DEFAULT_MOBILE_HUD,
  formatKeyCode,
  type HudControlId,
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

function resolveSocketUrl(): string {
  if (process.env.NEXT_PUBLIC_MEET_SOCKET_URL) {
    return process.env.NEXT_PUBLIC_MEET_SOCKET_URL;
  }
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:3002`;
  }
  return "http://localhost:3002";
}

function detectMobileTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const noHover = window.matchMedia("(hover: none)").matches;
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  return (coarse && noHover) || mobileUA;
}

function useIsTouchDevice(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mq1 = window.matchMedia("(pointer: coarse)");
      const mq2 = window.matchMedia("(hover: none)");
      mq1.addEventListener("change", onStoreChange);
      mq2.addEventListener("change", onStoreChange);
      return () => {
        mq1.removeEventListener("change", onStoreChange);
        mq2.removeEventListener("change", onStoreChange);
      };
    },
    detectMobileTouchDevice,
    () => false
  );
}

/**
 * Full-screen 3-Room Virtual Campus client:
 * - Natural FPS movement (ZQSD / WASD / Arrows) + Left-click mouse look / Right-click release
 * - Smart [TAB] context interaction (Sit / Stand, Share Screen on nearby TV, Open / Close Doors)
 * - Upgraded articulated avatars + procedural PBR wood/terrazzo/lighting
 */
export function VirtualRoomClient({ roomId }: { roomId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending: sessionPending, refetch: refetchSession } = useSession();

  const fallbackName =
    session?.user?.name || searchParams.get("name")?.trim() || "Student";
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
  const [deafened, setDeafened] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [editingHud, setEditingHud] = useState(false);
  const [selectedHudId, setSelectedHudId] = useState<HudControlId>("joystick");
  const [hudExportJson, setHudExportJson] = useState<string | null>(null);
  const dragHudRef = useRef<{
    target: HudControlId;
    startX: number;
    startY: number;
    origXPct: number;
    origYPct: number;
  } | null>(null);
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isTouchDevice = useIsTouchDevice();

  useEffect(() => {
    const doc = document as Document & { webkitFullscreenElement?: Element | null };
    const onFsChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, []);

  const socketRef = useRef<Socket | null>(null);
  const selfVideoRef = useRef<HTMLVideoElement | null>(null);
  const slideInputRef = useRef<HTMLInputElement | null>(null);
  const slideTargetRoomRef = useRef<RoomId>("boardroom");
  const localPosRef = useRef<[number, number, number]>([0, 0, 6.2]);
  const [sharedSlideUrls, setSharedSlideUrls] = useState<Partial<Record<RoomId, string>>>({});
  const [remoteTvPresenters, setRemoteTvPresenters] = useState<Partial<Record<RoomId, string>>>({});
  const [phoneShareModalOpen, setPhoneShareModalOpen] = useState(false);
  const [phoneShareLink, setPhoneShareLink] = useState("");
  const [fullscreenTvRoom, setFullscreenTvRoom] = useState<RoomId | null>(null);
  const [returnFsPrompt, setReturnFsPrompt] = useState(false);
  const wasFsBeforePickerRef = useRef(false);
  const fullscreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const [joinGate, setJoinGate] = useState<
    null | { type: "not_found" } | { type: "password"; name: string; error?: string }
  >(null);
  const [gatePassword, setGatePassword] = useState("");
  const [socketInstance, setSocketInstance] = useState<Socket | null>(null);
  const mobileInputRef = useRef<MobileInputState>({ moveX: 0, moveY: 0 });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyOrigin = useRef<{ x: number; y: number; id: number } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const supportsFs = Boolean(el.requestFullscreen || el.webkitRequestFullscreen);

    if (!supportsFs) {
      // iPhone Safari does not allow requestFullscreen on web pages; guide to true PWA fullscreen
      setIsFullscreen((prev) => !prev);
      window.scrollTo(0, 1);
      showToast("On iPhone: tap Share → Add to Home Screen for full screen");
      return;
    }

    try {
      if (!document.fullscreenElement && !doc.webkitFullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else {
          await el.webkitRequestFullscreen?.();
        }
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (type: string) => Promise<void>;
        };
        await orientation?.lock?.("landscape").catch(() => { });
      } else {
        screen.orientation?.unlock?.();
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else {
          await doc.webkitExitFullscreen?.();
        }
      }
    } catch {
      showToast("On iPhone: tap Share → Add to Home Screen for full screen");
    }
  }, [showToast]);

  const toggleScreenShare = useCallback(
    async (targetRoom: RoomId = "boardroom") => {
      if (screenStream && activeScreenRoom === targetRoom) {
        screenStream.getTracks().forEach((t) => t.stop());
        socketRef.current?.emit("tv-share", { roomId: targetRoom, active: false });
        setScreenStream(null);
        setActiveScreenRoom(null);
        showToast("Stopped screen sharing");
        return;
      }
      if (screenStream) {
        const videoTrackId = screenStream.getVideoTracks()[0]?.id ?? null;
        socketRef.current?.emit("tv-share", { roomId: activeScreenRoom, active: false });
        socketRef.current?.emit("tv-share", { roomId: targetRoom, videoTrackId, active: true });
        setActiveScreenRoom(targetRoom);
        showToast(`Moved screen share to ${targetRoom} TV`);
        return;
      }

      // Mobile browsers block getDisplayMedia() → open Pic / Link presenter modal!
      if (!navigator.mediaDevices?.getDisplayMedia) {
        slideTargetRoomRef.current = targetRoom;
        setPhoneShareModalOpen(true);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: false,
        });
        const videoTrack = stream.getVideoTracks()[0];
        videoTrack?.addEventListener("ended", () => {
          socketRef.current?.emit("tv-share", { roomId: targetRoom, active: false });
          setScreenStream(null);
          setActiveScreenRoom(null);
        });
        setScreenStream(stream);
        setActiveScreenRoom(targetRoom);
        socketRef.current?.emit("tv-share", {
          roomId: targetRoom,
          videoTrackId: videoTrack?.id ?? null,
          active: true,
        });
        showToast(`Sharing live on ${targetRoom} TV!`);
      } catch {
        // User canceled share picker
      }
    },
    [activeScreenRoom, screenStream, showToast]
  );

  const handleSlideSelected = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const room = slideTargetRoomRef.current;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : null;
        if (!dataUrl) return;
        setSharedSlideUrls((prev) => ({ ...prev, [room]: dataUrl }));
        socketRef.current?.emit("tv-slide", { roomId: room, dataUrl });
        showToast(`Slide cast to ${room} TV!`);
        if (wasFsBeforePickerRef.current && !document.fullscreenElement) {
          setReturnFsPrompt(true);
        }
        wasFsBeforePickerRef.current = false;
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    },
    [showToast]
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
    } else if (nearby.type === "room_code") {
      void navigator.clipboard
        ?.writeText(`${roomId} — ${window.location.href}`)
        .catch(() => { });
      showToast(`Copied room code: ${roomId.toUpperCase()}`);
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
        socketRef.current?.emit("door-state", { doorId: nearby.doorId, open: nextOpen });
        showToast(`${nextOpen ? "Opened" : "Closed"} ${nearby.doorId} door`);
        return { ...prev, [nearby.doorId]: nextOpen };
      });
    } else if (nearby.type === "tv") {
      void toggleScreenShare(nearby.roomId);
    }
  }, [localRegion, lockedDoors, nearby, roomId, showToast, toggleRoomLock, toggleScreenShare]);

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

  // Socket.io multiplayer connection (only connects when authenticated)
  useEffect(() => {
    if (!session?.user) return;
    const socket = io(resolveSocketUrl(), {
      transports: ["websocket", "polling"],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 5000,
    });
    socketRef.current = socket;

    const emitSelfPresence = () => {
      socket.emit("user-model", {
        name: userName,
        color: userColor,
        avatar: settings.avatar,
        position: localPosRef.current,
        rotationY: Math.PI,
        isSitting: Boolean(seatedChair),
        handRaised,
        isSpeaking,
      });
    };

    socket.on("connect", () => {
      setSocketInstance(socket);
      setMultiplayerStatus("live");
      let savedPass = "";
      try {
        savedPass = window.sessionStorage.getItem(`room-pass:${roomId}`) || "";
      } catch {
        // Ignore
      }
      socket.emit("join", { code: roomId, password: savedPass });
    });
    socket.on("connect_error", () => setMultiplayerStatus("solo"));
    socket.on("join-error", (err: { error?: string; name?: string }) => {
      if (err?.error === "ROOM_NOT_FOUND") {
        setJoinGate({ type: "not_found" });
      } else if (err?.error === "WRONG_PASSWORD") {
        setJoinGate({ type: "password", name: err.name || roomId });
      }
    });
    socket.on("joined-room", () => {
      setJoinGate(null);
      // Immediately publish presence so stationary players show up right away
      emitSelfPresence();
    });

    socket.on("all-users", (all: Record<string, RemotePeerState>) => {
      const list: RemotePeerState[] = Object.entries(all || {}).map(([id, data]) => {
        const position: [number, number, number] =
          Array.isArray(data?.position) && data.position.length === 3
            ? [Number(data.position[0]), Number(data.position[1]), Number(data.position[2])]
            : [0, 0, 6.2];
        return {
          id,
          name: data?.name || "Participant",
          color: data?.color || "#3B82F6",
          avatar: data?.avatar,
          position,
          rotationY: typeof data?.rotationY === "number" ? data.rotationY : 0,
          isSitting: Boolean(data?.isSitting),
          handRaised: Boolean(data?.handRaised),
          isSpeaking: Boolean(data?.isSpeaking),
        };
      });
      setRemotePeers(list);
    });

    socket.on("user-moved", (data: Partial<RemotePeerState> & { id?: string }) => {
      if (!data?.id || data.id === socket.id) return;
      const peerId = data.id;
      const position: [number, number, number] =
        Array.isArray(data.position) && data.position.length === 3
          ? [Number(data.position[0]), Number(data.position[1]), Number(data.position[2])]
          : [0, 0, 6.2];
      const nextPeer: RemotePeerState = {
        id: peerId,
        name: data.name || "Participant",
        color: data.color || "#3B82F6",
        avatar: data.avatar,
        position,
        rotationY: typeof data.rotationY === "number" ? data.rotationY : 0,
        isSitting: Boolean(data.isSitting),
        handRaised: Boolean(data.handRaised),
        isSpeaking: Boolean(data.isSpeaking),
      };
      setRemotePeers((prev) => {
        const idx = prev.findIndex((p) => p.id === peerId);
        if (idx === -1) return [...prev, nextPeer];
        const copy = [...prev];
        copy[idx] = nextPeer;
        return copy;
      });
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

    socket.on(
      "door-state",
      (payload: { doorId?: RoomId; open?: boolean }) => {
        if (!payload?.doorId || typeof payload.open !== "boolean") return;
        const target = payload.doorId;
        const open = payload.open;
        setOpenDoors((prev) => ({ ...prev, [target]: open }));
      }
    );

    socket.on("chat-message", (msg: ChatMessage) => {
      if (!msg?.id || !msg?.text) return;
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    });

    socket.on(
      "tv-slide",
      (payload: { roomId?: RoomId; dataUrl?: string | null }) => {
        if (!payload?.roomId) return;
        const target = payload.roomId;
        setSharedSlideUrls((prev) => ({
          ...prev,
          [target]: payload.dataUrl || undefined,
        }));
        if (payload.dataUrl) {
          setRemoteTvPresenters((prev) => {
            if (!(target in prev)) return prev;
            const next = { ...prev };
            delete next[target];
            return next;
          });
        }
      }
    );

    socket.on(
      "tv-share",
      (payload: { roomId?: RoomId; presenterId?: string; active?: boolean }) => {
        if (!payload?.roomId) return;
        const target = payload.roomId;
        setRemoteTvPresenters((prev) => {
          if (payload.active && payload.presenterId) {
            return { ...prev, [target]: payload.presenterId };
          }
          const next = { ...prev };
          delete next[target];
          return next;
        });
        if (payload.active) {
          setSharedSlideUrls((prev) => {
            if (!prev[target]) return prev;
            const next = { ...prev };
            delete next[target];
            return next;
          });
        }
      }
    );

    // Server tells previous presenter to stop when someone else takes over the same TV
    socket.on("tv-taken-over", (payload: { roomId?: RoomId }) => {
      const target = payload?.roomId;
      if (!target) return;
      setActiveScreenRoom((curr) => {
        if (curr === target) {
          setScreenStream((s) => {
            s?.getTracks().forEach((t) => t.stop());
            return null;
          });
          showToast(`Another student took over the ${target} TV`);
          return null;
        }
        return curr;
      });
      setSharedSlideUrls((prev) => {
        if (!prev[target]) return prev;
        const next = { ...prev };
        delete next[target];
        return next;
      });
    });

    const pollTimer = window.setInterval(() => {
      if (socket.connected) socket.emit("get-all-users");
    }, 2000);

    return () => {
      window.clearInterval(pollTimer);
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, session?.user?.id]);

  const roomOccupancy = useMemo<Record<RoomId, number>>(() => {
    const counts: Record<RoomId, number> = { boardroom: 0, study: 0, interview: 0 };
    if (localRegion !== "hall") counts[localRegion] += 1;
    for (const peer of remotePeers) {
      const reg = getRoomAtPosition(peer.position[0], peer.position[2]);
      if (reg !== "hall") counts[reg] += 1;
    }
    return counts;
  }, [localRegion, remotePeers]);

  const remotePeerIds = useMemo(
    () => remotePeers.map((p) => p.id).sort(),
    [remotePeers]
  );

  const { peerAudioStreams, peerVideoStreams, peerScreenStreams } = useWebRTCMesh({
    socketRef,
    remotePeerIds,
    localAudioStream: micStream,
    localVideoStream: camStream,
    localScreenStream: screenStream,
    connected: multiplayerStatus === "live" && Boolean(session?.user),
  });

  const remoteScreenByRoom = useMemo<Partial<Record<RoomId, MediaStream>>>(() => {
    const out: Partial<Record<RoomId, MediaStream>> = {};
    (["boardroom", "study", "interview"] as RoomId[]).forEach((rid) => {
      const presenterId = remoteTvPresenters[rid];
      if (presenterId && peerScreenStreams[presenterId]) {
        out[rid] = peerScreenStreams[presenterId];
      }
    });
    return out;
  }, [peerScreenStreams, remoteTvPresenters]);

  // Active TV media for the room the player is currently standing inside
  const currentRoomTvStream: MediaStream | null =
    localRegion !== "hall"
      ? activeScreenRoom === localRegion && screenStream
        ? screenStream
        : remoteScreenByRoom[localRegion] ?? null
      : null;
  const currentRoomTvSlide: string | null =
    localRegion !== "hall" ? sharedSlideUrls[localRegion] ?? null : null;
  const canWatchCurrentTv = Boolean(currentRoomTvStream || currentRoomTvSlide);

  const fsTvStream: MediaStream | null = fullscreenTvRoom
    ? activeScreenRoom === fullscreenTvRoom && screenStream
      ? screenStream
      : remoteScreenByRoom[fullscreenTvRoom] ?? null
    : null;
  const fsTvSlide: string | null = fullscreenTvRoom
    ? sharedSlideUrls[fullscreenTvRoom] ?? null
    : null;

  useEffect(() => {
    const el = fullscreenVideoRef.current;
    if (!el) return;
    el.srcObject = fsTvStream;
    if (fsTvStream) void el.play().catch(() => {});
    return () => {
      el.srcObject = null;
    };
  }, [fsTvStream]);

  useSpatialAudio({
    listenerPosRef: localPosRef,
    remotePeers,
    peerStreams: peerAudioStreams,
    openDoors,
    lockedDoors,
    deafened,
  });

  const acousticBadge = useMemo(
    () => getAcousticZoneBadge(localRegion, openDoors, lockedDoors),
    [localRegion, lockedDoors, openDoors]
  );

  const broadcastState = useCallback(
    (pos: [number, number, number], rotY: number, isSitting: boolean) => {
      localPosRef.current = pos;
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

  // Stop each media stream ONLY when that specific stream is replaced or on unmount
  // (previously combined in one effect, which killed camera/screen whenever mic toggled!)
  useEffect(() => {
    return () => {
      micStream?.getTracks().forEach((t) => t.stop());
    };
  }, [micStream]);

  useEffect(() => {
    return () => {
      camStream?.getTracks().forEach((t) => t.stop());
    };
  }, [camStream]);

  useEffect(() => {
    return () => {
      screenStream?.getTracks().forEach((t) => t.stop());
    };
  }, [screenStream]);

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
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast("Mic requires HTTPS or localhost on phones");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicStream(stream);
      setMicOn(true);
      setIsSpeaking(true);
      showToast("Microphone live (spatial audio active)");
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
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast("Camera requires HTTPS or localhost on phones");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 15 } },
      });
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
    const msg: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: userName,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, msg]);
    socketRef.current?.emit("chat-message", msg);
    setChatInput("");
  }

  // Require Skill Bridge login before entering any 3D Campus room
  if (sessionPending) {
    return (
      <div className="fixed inset-0 flex h-[100dvh] w-[100dvw] items-center justify-center bg-[#111315] text-xs font-bold uppercase tracking-widest text-[#5EEAD4]">
        Checking your Skill Bridge account...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="fixed inset-0 flex h-[100dvh] w-[100dvw] items-center justify-center overflow-hidden bg-[#111315] p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,118,110,0.28),transparent_60%)]" />
        <AuthPromptModal
          open
          onClose={() => router.push("/rooms")}
          title={`Sign in to join ${roomId}`}
          subtitle="Use your Skill Bridge account or Google to enter the 3D Campus with your real name."
          onSuccess={() => {
            void refetchSession();
          }}
        />
      </div>
    );
  }

  if (joinGate?.type === "not_found") {
    return (
      <div className="fixed inset-0 flex h-[100dvh] w-[100dvw] items-center justify-center bg-[#111315] p-6 text-center text-[#F8F7F4]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#191C20] p-8 shadow-2xl">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-rose-400">
            Room Not Found
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase tracking-tight">
            &ldquo;{roomId}&rdquo; Does Not Exist
          </h1>
          <p className="text-sm text-white/70">
            Double-check the room code you entered, or head back to the Lobby to join Main Campus or create a new room.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/rooms/main-campus")}
              className="cursor-pointer rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078]"
            >
              Join Main Campus
            </button>
            <button
              type="button"
              onClick={() => router.push("/rooms")}
              className="cursor-pointer rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15"
            >
              Back to Rooms
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (joinGate?.type === "password") {
    return (
      <div className="fixed inset-0 flex h-[100dvh] w-[100dvw] items-center justify-center bg-[#111315] p-6 text-center text-[#F8F7F4]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const pass = gatePassword.trim();
            if (!pass) {
              setJoinGate({ ...joinGate, error: "Please enter the room password." });
              return;
            }
            socketRef.current?.emit(
              "join",
              { code: roomId, password: pass },
              (res: { ok?: boolean }) => {
                if (res?.ok) {
                  try {
                    window.sessionStorage.setItem(`room-pass:${roomId}`, pass);
                  } catch {
                    // Ignore
                  }
                  setJoinGate(null);
                } else {
                  setJoinGate({ ...joinGate, error: "Wrong password. Please try again." });
                }
              }
            );
          }}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-white/15 bg-[#191C20] p-8 shadow-2xl"
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EEAD4]">
            Private Room
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
            {joinGate.name}
          </h1>
          <p className="text-xs text-white/65">
            Enter the password shared by the room owner to join.
          </p>
          <input
            type="password"
            autoFocus
            value={gatePassword}
            onChange={(e) => setGatePassword(e.target.value)}
            placeholder="Room password..."
            className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
          />
          {joinGate.error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {joinGate.error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => router.push("/rooms")}
              className="flex-1 cursor-pointer rounded-xl border border-white/20 py-2.5 text-xs font-bold uppercase tracking-wider text-white/80 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 cursor-pointer rounded-xl bg-[#0F766E] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078]"
            >
              Enter
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-[100dvw] touch-none select-none overflow-hidden overscroll-none bg-[#E9E7E0] text-[#111315]"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <MeetingRoomScene
        roomCode={roomId}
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
        sharedSlideUrls={sharedSlideUrls}
        remoteScreenByRoom={remoteScreenByRoom}
        localRegion={localRegion}
        nearbyInteraction={nearby}
        remotePeers={remotePeers}
        peerVideoStreams={peerVideoStreams}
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
          <span
            className={cn(
              "hidden items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase sm:inline-flex",
              acousticBadge.tone === "private"
                ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40"
                : acousticBadge.tone === "open"
                  ? "bg-[#0F766E]/35 text-[#5EEAD4] ring-1 ring-[#5EEAD4]/40"
                  : "bg-white/10 text-white/80"
            )}
          >
            {acousticBadge.tone === "private" ? (
              <Lock className="h-3 w-3" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
            {acousticBadge.label} · {acousticBadge.detail}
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
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#111315]/88 text-white shadow-lg backdrop-blur-md hover:border-[#5EEAD4] hover:bg-[#0F766E]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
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

      {/* "Watch Fullscreen TV" button — appears automatically inside any room with an active share! */}
      {canWatchCurrentTv && localRegion !== "hall" && !fullscreenTvRoom && !menuOpen && !hubOpen && (
        <button
          type="button"
          onClick={() => setFullscreenTvRoom(localRegion)}
          className="fixed left-1/2 top-16 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-[#5EEAD4]/70 bg-[#0F766E] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-2xl transition hover:bg-[#148078] active:scale-95"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Watch TV Fullscreen</span>
        </button>
      )}

      {/* Subtle center dot when pointer locked */}
      {mouseLocked && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 ring-1 ring-[#111315]/60" />
      )}

      {/* Smart Context Interaction Prompt (DESKTOP bottom-center; PHONE lives on the RIGHT!) */}
      {!isTouchDevice && nearby && !menuOpen && !hubOpen && (
        <button
          type="button"
          onClick={triggerNearbyInteraction}
          className="fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full border border-[#5EEAD4]/60 bg-[#111315]/92 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-2xl backdrop-blur-md active:scale-95"
        >
          <kbd className="rounded bg-[#0F766E] px-2 py-0.5 font-mono text-[11px] text-white">
            {formatKeyCode(settings.keybinds.interact)}
          </kbd>
          <span>{nearby.label}</span>
        </button>
      )}

      {/* Mobile HUD Edit Mode Banner (Tap any circle to select, drag to move, resize individually!) */}
      {editingHud && (
        <div className="fixed inset-x-0 top-3 z-[140] flex flex-wrap items-center justify-center gap-2 px-3">
          <div className="flex flex-wrap items-center gap-2.5 rounded-full border border-[#5EEAD4]/60 bg-[#111315]/95 px-4 py-2 text-xs text-white shadow-2xl backdrop-blur-md">
            <span className="font-bold uppercase tracking-wider text-[#5EEAD4]">
              Editing: {selectedHudId}
            </span>
            <label className="flex items-center gap-2 text-[11px] text-white/85">
              <span>Size</span>
              <input
                type="range"
                min={0.65}
                max={1.45}
                step={0.05}
                value={settings.mobileHud[selectedHudId].scale}
                onChange={(e) => {
                  const nextScale = Number(e.target.value);
                  updateSettings({
                    ...settings,
                    mobileHud: {
                      ...settings.mobileHud,
                      [selectedHudId]: {
                        ...settings.mobileHud[selectedHudId],
                        scale: nextScale,
                      },
                    },
                  });
                }}
                className="w-24 accent-[#0F766E]"
              />
              <span className="font-mono text-[#5EEAD4]">
                {settings.mobileHud[selectedHudId].scale.toFixed(2)}×
              </span>
            </label>
            <button
              type="button"
              onClick={() => {
                const json = JSON.stringify(settings.mobileHud);
                if (navigator.clipboard?.writeText) {
                  void navigator.clipboard.writeText(json).catch(() => { });
                }
                setHudExportJson(json);
              }}
              className="cursor-pointer rounded-full border border-[#5EEAD4]/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5EEAD4] hover:bg-[#0F766E]/30"
            >
              Copy Defaults
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ ...settings, mobileHud: { ...DEFAULT_MOBILE_HUD } })
              }
              className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/80 hover:bg-white/10"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setEditingHud(false)}
              className="cursor-pointer rounded-full bg-[#0F766E] px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-[#148078]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Mobile Virtual Game Joystick (independent draggable & resizable circle) */}
      {isTouchDevice && !menuOpen && !hubOpen && (
        <div
          aria-label="Movement joystick"
          style={{
            left: `${settings.mobileHud.joystick.xPct}%`,
            top: `${settings.mobileHud.joystick.yPct}%`,
            transform: `translate(-50%, -50%) scale(${settings.mobileHud.joystick.scale})`,
          }}
          onPointerDown={(e) => {
            if (!editingHud) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setSelectedHudId("joystick");
            dragHudRef.current = {
              target: "joystick",
              startX: e.clientX,
              startY: e.clientY,
              origXPct: settings.mobileHud.joystick.xPct,
              origYPct: settings.mobileHud.joystick.yPct,
            };
          }}
          onPointerMove={(e) => {
            if (!editingHud || dragHudRef.current?.target !== "joystick") return;
            const d = dragHudRef.current;
            const xPct = Math.max(5, Math.min(95, d.origXPct + ((e.clientX - d.startX) / window.innerWidth) * 100));
            const yPct = Math.max(10, Math.min(92, d.origYPct + ((e.clientY - d.startY) / window.innerHeight) * 100));
            updateSettings({
              ...settings,
              mobileHud: {
                ...settings.mobileHud,
                joystick: { ...settings.mobileHud.joystick, xPct: Math.round(xPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 },
              },
            });
          }}
          onPointerUp={() => {
            if (editingHud) dragHudRef.current = null;
          }}
          onTouchStart={(e) => {
            if (editingHud) return;
            const t = e.changedTouches[0];
            if (!t) return;
            joyOrigin.current = { x: t.clientX, y: t.clientY, id: t.identifier };
          }}
          onTouchMove={(e) => {
            if (editingHud) return;
            const orig = joyOrigin.current;
            if (!orig) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
              const touch = e.changedTouches[i]!;
              if (touch.identifier === orig.id) {
                const maxR = 36;
                const rawX = touch.clientX - orig.x;
                const rawY = touch.clientY - orig.y;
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
            if (editingHud) return;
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
          className={cn(
            "fixed z-30 flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 bg-[#111315]/55 backdrop-blur-md",
            editingHud && selectedHudId === "joystick"
              ? "border-dashed border-[#5EEAD4] ring-4 ring-[#5EEAD4]/40"
              : editingHud
                ? "border-dashed border-white/55"
                : "border-white/35"
          )}
        >
          <div
            style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            className="h-11 w-11 rounded-full border border-white/70 bg-[#0F766E]/90 shadow-lg"
          />
        </div>
      )}

      {/* Independent Mobile Circle Button: INTERACT (visible while editing OR near target!) */}
      {isTouchDevice && !menuOpen && !hubOpen && (editingHud || Boolean(nearby)) && (
        <button
          type="button"
          aria-label="Interact"
          style={{
            left: `${settings.mobileHud.interact.xPct}%`,
            top: `${settings.mobileHud.interact.yPct}%`,
            transform: `translate(-50%, -50%) scale(${settings.mobileHud.interact.scale})`,
          }}
          onPointerDown={(e) => {
            if (!editingHud) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setSelectedHudId("interact");
            dragHudRef.current = {
              target: "interact",
              startX: e.clientX,
              startY: e.clientY,
              origXPct: settings.mobileHud.interact.xPct,
              origYPct: settings.mobileHud.interact.yPct,
            };
          }}
          onPointerMove={(e) => {
            if (!editingHud || dragHudRef.current?.target !== "interact") return;
            const d = dragHudRef.current;
            const xPct = Math.max(5, Math.min(95, d.origXPct + ((e.clientX - d.startX) / window.innerWidth) * 100));
            const yPct = Math.max(10, Math.min(92, d.origYPct + ((e.clientY - d.startY) / window.innerHeight) * 100));
            updateSettings({
              ...settings,
              mobileHud: {
                ...settings.mobileHud,
                interact: { ...settings.mobileHud.interact, xPct: Math.round(xPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 },
              },
            });
          }}
          onPointerUp={() => {
            if (editingHud) dragHudRef.current = null;
          }}
          onClick={() => {
            if (!editingHud) triggerNearbyInteraction();
          }}
          className={cn(
            "fixed z-30 flex h-16 w-16 touch-none cursor-pointer items-center justify-center rounded-full border-2 bg-[#0F766E] text-[10px] font-bold uppercase tracking-wider text-white shadow-xl active:scale-95",
            editingHud && selectedHudId === "interact"
              ? "border-dashed border-[#5EEAD4] ring-4 ring-[#5EEAD4]/50"
              : "border-[#5EEAD4]/80"
          )}
        >
          Tap
        </button>
      )}

      {/* Independent Mobile Circle Button: RAISE HAND */}
      {isTouchDevice && !menuOpen && !hubOpen && (
        <button
          type="button"
          aria-label="Raise Hand"
          style={{
            left: `${settings.mobileHud.raiseHand.xPct}%`,
            top: `${settings.mobileHud.raiseHand.yPct}%`,
            transform: `translate(-50%, -50%) scale(${settings.mobileHud.raiseHand.scale})`,
          }}
          onPointerDown={(e) => {
            if (!editingHud) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setSelectedHudId("raiseHand");
            dragHudRef.current = {
              target: "raiseHand",
              startX: e.clientX,
              startY: e.clientY,
              origXPct: settings.mobileHud.raiseHand.xPct,
              origYPct: settings.mobileHud.raiseHand.yPct,
            };
          }}
          onPointerMove={(e) => {
            if (!editingHud || dragHudRef.current?.target !== "raiseHand") return;
            const d = dragHudRef.current;
            const xPct = Math.max(5, Math.min(95, d.origXPct + ((e.clientX - d.startX) / window.innerWidth) * 100));
            const yPct = Math.max(10, Math.min(92, d.origYPct + ((e.clientY - d.startY) / window.innerHeight) * 100));
            updateSettings({
              ...settings,
              mobileHud: {
                ...settings.mobileHud,
                raiseHand: { ...settings.mobileHud.raiseHand, xPct: Math.round(xPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 },
              },
            });
          }}
          onPointerUp={() => {
            if (editingHud) dragHudRef.current = null;
          }}
          onClick={() => {
            if (!editingHud) setHandRaised((h) => !h);
          }}
          className={cn(
            "fixed z-30 flex h-14 w-14 touch-none cursor-pointer items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-md active:scale-95",
            handRaised ? "bg-amber-500 text-[#111315]" : "bg-[#111315]/82 text-white",
            editingHud && selectedHudId === "raiseHand"
              ? "border-dashed border-[#5EEAD4] ring-4 ring-[#5EEAD4]/50"
              : "border-white/30"
          )}
        >
          <Hand className="h-5 w-5" />
        </button>
      )}

      {/* Independent Mobile Circle Button: CONTROLS POP-UP */}
      {isTouchDevice && !menuOpen && !hubOpen && (
        <button
          type="button"
          aria-label="Open Room Controls"
          style={{
            left: `${settings.mobileHud.controls.xPct}%`,
            top: `${settings.mobileHud.controls.yPct}%`,
            transform: `translate(-50%, -50%) scale(${settings.mobileHud.controls.scale})`,
          }}
          onPointerDown={(e) => {
            if (!editingHud) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setSelectedHudId("controls");
            dragHudRef.current = {
              target: "controls",
              startX: e.clientX,
              startY: e.clientY,
              origXPct: settings.mobileHud.controls.xPct,
              origYPct: settings.mobileHud.controls.yPct,
            };
          }}
          onPointerMove={(e) => {
            if (!editingHud || dragHudRef.current?.target !== "controls") return;
            const d = dragHudRef.current;
            const xPct = Math.max(5, Math.min(95, d.origXPct + ((e.clientX - d.startX) / window.innerWidth) * 100));
            const yPct = Math.max(10, Math.min(92, d.origYPct + ((e.clientY - d.startY) / window.innerHeight) * 100));
            updateSettings({
              ...settings,
              mobileHud: {
                ...settings.mobileHud,
                controls: { ...settings.mobileHud.controls, xPct: Math.round(xPct * 10) / 10, yPct: Math.round(yPct * 10) / 10 },
              },
            });
          }}
          onPointerUp={() => {
            if (editingHud) dragHudRef.current = null;
          }}
          onClick={() => {
            if (!editingHud) setMobileControlsOpen((o) => !o);
          }}
          className={cn(
            "fixed z-30 flex h-14 w-14 touch-none cursor-pointer items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-md active:scale-95",
            mobileControlsOpen ? "bg-[#0F766E] text-white" : "bg-[#111315]/82 text-white",
            editingHud && selectedHudId === "controls"
              ? "border-dashed border-[#5EEAD4] ring-4 ring-[#5EEAD4]/50"
              : "border-white/30"
          )}
        >
          <SlidersHorizontal className="h-5 w-5" />
        </button>
      )}

      {/* Mobile Controls Pop-Up Drawer (opened from Right button, closes with Done) */}
      {isTouchDevice && mobileControlsOpen && !menuOpen && !hubOpen && (
        <div
          role="dialog"
          aria-label="Room Controls"
          className="fixed inset-0 z-[115] flex items-center justify-center bg-[#111315]/55 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-xs space-y-4 rounded-2xl border border-white/15 bg-[#111315] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
                Call & Room Controls
              </span>
              <button
                type="button"
                onClick={() => setMobileControlsOpen(false)}
                className="cursor-pointer rounded-full bg-[#0F766E] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
              >
                Done
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-[10px] font-bold uppercase">
              <button
                type="button"
                onClick={toggleMic}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl p-3",
                  micOn ? "bg-[#0F766E] text-white" : "bg-white/10 text-white/80"
                )}
              >
                {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                <span>{micOn ? "Mic On" : "Mic Off"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeafened((d) => {
                    const next = !d;
                    showToast(next ? "Incoming audio muted" : "Hearing room audio");
                    return next;
                  });
                }}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl p-3",
                  !deafened ? "bg-[#0F766E] text-white" : "bg-rose-600/80 text-white"
                )}
              >
                {!deafened ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                <span>{!deafened ? "Hear On" : "Muted"}</span>
              </button>
              <button
                type="button"
                onClick={toggleCam}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-xl p-3",
                  camOn ? "bg-[#0F766E] text-white" : "bg-white/10 text-white/80"
                )}
              >
                {camOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                <span>Camera</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileControlsOpen(false);
                  void toggleScreenShare(activeScreenRoom ?? "boardroom");
                }}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 p-3 text-white/80"
              >
                <Monitor className="h-5 w-5" />
                <span>Share TV</span>
              </button>
              <button
                type="button"
                onClick={() => setCameraMode((m) => (m === "third" ? "first" : "third"))}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 p-3 text-white/80"
              >
                {cameraMode === "third" ? <User className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                <span>{cameraMode === "third" ? "3rd View" : "1st View"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileControlsOpen(false);
                  setChatOpen((o) => !o);
                }}
                className="flex flex-col items-center gap-1.5 rounded-xl bg-white/10 p-3 text-white/80"
              >
                <MessageSquare className="h-5 w-5" />
                <span>Chat</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => router.push("/rooms")}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
            >
              <PhoneOff className="h-4 w-4" /> Leave Room
            </button>
          </div>
        </div>
      )}

      {/* Compact Control Hint Pill (desktop non-touch only) */}
      {!isTouchDevice && (
        <div className="pointer-events-none absolute bottom-24 left-4 z-10 rounded-full bg-[#111315]/75 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white/85 backdrop-blur-sm">
          {mouseLocked
            ? "Right-click / Esc: Release mouse · ZQSD Move · A Hand · TAB Interact"
            : "Left-click: Look around · Z/Q/S/D Move · A Hand · TAB Interact · V Camera"}
        </div>
      )}

      {/* Hidden image picker for mobile "Present Slide / Photo" onto the 3D TV */}
      <input
        ref={slideInputRef}
        type="file"
        accept="image/*"
        onChange={handleSlideSelected}
        className="hidden"
      />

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

      {/* Floating Control Dock (Desktop only — Phones use the right-side cluster!) */}
      {!isTouchDevice && (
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
            onClick={() => {
              setDeafened((d) => {
                const next = !d;
                showToast(next ? "Incoming audio muted" : "Hearing room audio");
                return next;
              });
            }}
            title={deafened ? "Hear Room Audio" : "Mute Incoming Audio"}
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors",
              !deafened ? "bg-white/10 hover:bg-white/20" : "bg-rose-600/85 text-white"
            )}
          >
            {!deafened ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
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
      )}
      {/* Horizontal-Only Phone Lock (no portrait bypass inside the 3D Campus!) */}
      {isTouchDevice && (
        <div className="fixed inset-0 z-[160] hidden flex-col items-center justify-center bg-[#111315] p-6 text-center text-[#F8F7F4] portrait:flex landscape:hidden">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#5EEAD4]/40 bg-[#0F766E]/20 text-[#5EEAD4]">
            <RotateCw className="h-8 w-8 animate-spin" style={{ animationDuration: "3s" }} />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase tracking-tight">
            Rotate to Landscape
          </h2>
          <p className="mt-2 max-w-xs text-sm text-white/70">
            The 3D Campus runs in horizontal fullscreen mode on phones. Turn your device sideways to enter.
          </p>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F766E] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:bg-[#148078]"
          >
            <Maximize2 className="h-4 w-4" />
            Enter Fullscreen &amp; Landscape
          </button>
        </div>
      )}

      {/* Phone Share TV Modal (Pic upload OR Image/Link share — zero heavy video uploads!) */}
      {phoneShareModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#111315]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-white/15 bg-[#111315] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
                Present on TV
              </span>
              <button
                type="button"
                onClick={() => setPhoneShareModalOpen(false)}
                className="cursor-pointer text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                wasFsBeforePickerRef.current = Boolean(document.fullscreenElement);
                setPhoneShareModalOpen(false);
                slideInputRef.current?.click();
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#148078]"
            >
              Upload Photo / Slide
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const url = phoneShareLink.trim();
                if (!url) return;
                const room = slideTargetRoomRef.current;
                setSharedSlideUrls((prev) => ({ ...prev, [room]: url }));
                socketRef.current?.emit("tv-slide", { roomId: room, dataUrl: url });
                setPhoneShareLink("");
                setPhoneShareModalOpen(false);
                showToast(`Link shared to ${room} TV!`);
              }}
              className="space-y-2 border-t border-white/10 pt-3"
            >
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                Or Paste Image / Direct Link
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={phoneShareLink}
                  onChange={(e) => setPhoneShareLink(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:border-[#5EEAD4] focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold uppercase text-white hover:bg-[#0F766E]"
                >
                  Share
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {hubOpen && (
        <RoomHubModal
          currentRoomId={roomId}
          socket={socketInstance}
          onClose={() => setHubOpen(false)}
        />
      )}
      {/* HUD Export JSON fallback modal (works even on plain http:// LAN phones!) */}
      {hudExportJson && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#111315]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-3 rounded-2xl border border-white/15 bg-[#111315] p-5 text-white shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5EEAD4]">
              Copy Your HUD Defaults
            </p>
            <p className="text-[11px] text-white/70">
              Select &amp; copy this text, then paste it in chat so I save it as the permanent default:
            </p>
            <textarea
              readOnly
              value={hudExportJson}
              onFocus={(e) => e.currentTarget.select()}
              rows={4}
              className="w-full rounded-xl border border-[#5EEAD4]/40 bg-black/50 p-2.5 font-mono text-[11px] text-[#5EEAD4] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setHudExportJson(null)}
              className="w-full cursor-pointer rounded-full bg-[#0F766E] py-2 text-xs font-bold uppercase tracking-wider text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen TV Cinema Overlay */}
      {fullscreenTvRoom && (
        <div className="fixed inset-0 z-[155] flex flex-col bg-[#0B0D0F] p-3 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#5EEAD4]">
              {fullscreenTvRoom} TV · Fullscreen View
            </span>
            <button
              type="button"
              onClick={() => setFullscreenTvRoom(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0F766E]"
            >
              <X className="h-4 w-4" />
              Back to 3D Room
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black">
            {fsTvStream ? (
              <video
                ref={fullscreenVideoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-contain"
              />
            ) : fsTvSlide ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={fsTvSlide}
                alt="Shared slide"
                className="h-full w-full object-contain"
              />
            ) : (
              <p className="text-sm text-white/60">Screen share ended.</p>
            )}
          </div>
        </div>
      )}

      {/* One-tap restore fullscreen prompt after returning from phone gallery picker */}
      {returnFsPrompt && !isFullscreen && (
        <button
          type="button"
          onClick={() => {
            setReturnFsPrompt(false);
            void toggleFullscreen();
          }}
          className="fixed left-1/2 top-4 z-[155] flex -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border border-[#5EEAD4] bg-[#0F766E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-2xl"
        >
          <Maximize2 className="h-4 w-4" />
          Return to Fullscreen
        </button>
      )}

      {menuOpen && (
        <RoomPauseMenu
          open={menuOpen}
          settings={settings}
          isTouchDevice={isTouchDevice}
          onChange={updateSettings}
          onEditMobileHud={() => {
            setMenuOpen(false);
            setMobileControlsOpen(false);
            setEditingHud(true);
          }}
          onResume={() => setMenuOpen(false)}
          onLeave={() => router.push("/rooms")}
        />
      )}
    </div>
  );
}
