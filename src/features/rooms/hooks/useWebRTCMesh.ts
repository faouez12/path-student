"use client";

import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

/**
 * Lightweight native WebRTC peer-to-peer mesh signaled over Socket.io.
 * Sends local microphone audio + optional webcam video (320×240 bubble) to peers
 * with automatic SDP renegotiation whenever mic or camera is toggled ON/OFF.
 */
export function useWebRTCMesh({
  socketRef,
  remotePeerIds,
  localAudioStream,
  localVideoStream,
  connected,
}: {
  socketRef: React.RefObject<Socket | null>;
  remotePeerIds: string[];
  localAudioStream: MediaStream | null;
  localVideoStream: MediaStream | null;
  connected: boolean;
}) {
  const pcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localAudioRef = useRef<MediaStream | null>(localAudioStream);
  const localVideoRef = useRef<MediaStream | null>(localVideoStream);
  const [peerAudioStreams, setPeerAudioStreams] = useState<Record<string, MediaStream>>({});
  const [peerVideoStreams, setPeerVideoStreams] = useState<Record<string, MediaStream>>({});

  // Helper to sync a single track kind ("audio" | "video") and renegotiate if newly added
  const syncTrackKind = (
    kind: "audio" | "video",
    stream: MediaStream | null
  ) => {
    const socket = socketRef.current;
    const pcs = pcsRef.current;
    const newTrack =
      kind === "audio"
        ? stream?.getAudioTracks()[0] ?? null
        : stream?.getVideoTracks()[0] ?? null;

    for (const [peerId, pc] of pcs.entries()) {
      const sender = pc.getSenders().find((s) => s.track?.kind === kind);
      if (sender) {
        void sender.replaceTrack(newTrack).catch(() => {});
      } else if (newTrack && stream) {
        pc.addTrack(newTrack, stream);
        if (socket && socket.connected && pc.signalingState === "stable") {
          void pc
            .createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true })
            .then(async (offer) => {
              await pc.setLocalDescription(offer);
              socket.emit("webrtc-offer", { to: peerId, offer });
            })
            .catch(() => {});
        }
      }
    }
  };

  useEffect(() => {
    localAudioRef.current = localAudioStream;
    syncTrackKind("audio", localAudioStream);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localAudioStream, socketRef]);

  useEffect(() => {
    localVideoRef.current = localVideoStream;
    syncTrackKind("video", localVideoStream);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localVideoStream, socketRef]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !connected) return;
    const pcs = pcsRef.current;

    const removePeer = (peerId: string) => {
      const pc = pcs.get(peerId);
      if (pc) {
        pc.close();
        pcs.delete(peerId);
      }
      setPeerAudioStreams((prev) => {
        if (!(peerId in prev)) return prev;
        const next = { ...prev };
        delete next[peerId];
        return next;
      });
      setPeerVideoStreams((prev) => {
        if (!(peerId in prev)) return prev;
        const next = { ...prev };
        delete next[peerId];
        return next;
      });
    };

    const getOrCreatePC = (peerId: string): RTCPeerConnection => {
      const existing = pcs.get(peerId);
      if (existing) return existing;

      const pc = new RTCPeerConnection(RTC_CONFIG);

      if (localAudioRef.current) {
        for (const track of localAudioRef.current.getAudioTracks()) {
          pc.addTrack(track, localAudioRef.current);
        }
      }
      if (localVideoRef.current) {
        for (const track of localVideoRef.current.getVideoTracks()) {
          pc.addTrack(track, localVideoRef.current);
        }
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit("webrtc-ice", { to: peerId, candidate: e.candidate });
        }
      };

      pc.ontrack = (e) => {
        const track = e.track;
        if (track.kind === "audio") {
          const stream = new MediaStream([track]);
          setPeerAudioStreams((prev) => ({ ...prev, [peerId]: stream }));
        } else if (track.kind === "video") {
          const stream = new MediaStream([track]);
          setPeerVideoStreams((prev) => ({ ...prev, [peerId]: stream }));
          track.onended = () => {
            setPeerVideoStreams((prev) => {
              if (!(peerId in prev)) return prev;
              const next = { ...prev };
              delete next[peerId];
              return next;
            });
          };
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed" || pc.connectionState === "closed") {
          removePeer(peerId);
        }
      };

      pcs.set(peerId, pc);
      return pc;
    };

    const onOffer = async ({
      from,
      offer,
    }: {
      from?: string;
      offer?: RTCSessionDescriptionInit;
    }) => {
      if (!from || !offer) return;
      try {
        const pc = getOrCreatePC(from);
        if (pc.signalingState !== "stable") {
          await pc.setLocalDescription({ type: "rollback" });
        }
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("webrtc-answer", { to: from, answer });
      } catch {
        // Ignore transient negotiation errors
      }
    };

    const onAnswer = async ({
      from,
      answer,
    }: {
      from?: string;
      answer?: RTCSessionDescriptionInit;
    }) => {
      if (!from || !answer) return;
      const pc = pcs.get(from);
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      } catch {
        // Ignore transient errors
      }
    };

    const onIce = async ({
      from,
      candidate,
    }: {
      from?: string;
      candidate?: RTCIceCandidateInit;
    }) => {
      if (!from || !candidate) return;
      const pc = pcs.get(from);
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Ignore ICE race errors
      }
    };

    const onUserDisconnected = ({ socketId }: { socketId: string }) => {
      removePeer(socketId);
    };

    socket.on("webrtc-offer", onOffer);
    socket.on("webrtc-answer", onAnswer);
    socket.on("webrtc-ice", onIce);
    socket.on("user-disconnected", onUserDisconnected);

    for (const peerId of remotePeerIds) {
      if (!pcs.has(peerId) && socket.id && socket.id > peerId) {
        const pc = getOrCreatePC(peerId);
        void pc
          .createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true })
          .then(async (offer) => {
            await pc.setLocalDescription(offer);
            socket.emit("webrtc-offer", { to: peerId, offer });
          })
          .catch(() => {});
      }
    }

    const activeSet = new Set(remotePeerIds);
    for (const peerId of [...pcs.keys()]) {
      if (!activeSet.has(peerId)) removePeer(peerId);
    }

    return () => {
      socket.off("webrtc-offer", onOffer);
      socket.off("webrtc-answer", onAnswer);
      socket.off("webrtc-ice", onIce);
      socket.off("user-disconnected", onUserDisconnected);
    };
  }, [connected, remotePeerIds, socketRef]);

  useEffect(() => {
    const pcs = pcsRef.current;
    return () => {
      for (const pc of pcs.values()) pc.close();
      pcs.clear();
    };
  }, []);

  return { peerAudioStreams, peerVideoStreams };
}
