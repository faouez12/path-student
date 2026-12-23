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
 * Supports turning microphone ON/OFF at any time with automatic SDP renegotiation
 * so peers hear each other immediately through `useSpatialAudio()`.
 */
export function useWebRTCMesh({
  socketRef,
  remotePeerIds,
  localAudioStream,
  connected,
}: {
  socketRef: React.RefObject<Socket | null>;
  remotePeerIds: string[];
  localAudioStream: MediaStream | null;
  connected: boolean;
}) {
  const pcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(localAudioStream);
  const [peerStreams, setPeerStreams] = useState<Record<string, MediaStream>>({});

  // Sync local mic track to every active peer connection + renegotiate when adding a track
  useEffect(() => {
    localStreamRef.current = localAudioStream;
    const socket = socketRef.current;
    const pcs = pcsRef.current;
    const newTrack = localAudioStream?.getAudioTracks()[0] ?? null;

    for (const [peerId, pc] of pcs.entries()) {
      const audioSender = pc.getSenders().find((s) => s.track?.kind === "audio");

      if (audioSender) {
        void audioSender.replaceTrack(newTrack).catch(() => {});
      } else if (newTrack && localAudioStream) {
        pc.addTrack(newTrack, localAudioStream);
        // Renegotiate immediately so the remote peer receives our newly enabled mic!
        if (socket && socket.connected && pc.signalingState === "stable") {
          void pc
            .createOffer({ offerToReceiveAudio: true })
            .then(async (offer) => {
              await pc.setLocalDescription(offer);
              socket.emit("webrtc-offer", { to: peerId, offer });
            })
            .catch(() => {});
        }
      }
    }
  }, [localAudioStream, socketRef]);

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
      setPeerStreams((prev) => {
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

      if (localStreamRef.current) {
        for (const track of localStreamRef.current.getAudioTracks()) {
          pc.addTrack(track, localStreamRef.current);
        }
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit("webrtc-ice", { to: peerId, candidate: e.candidate });
        }
      };

      pc.ontrack = (e) => {
        const stream = e.streams[0] ?? new MediaStream([e.track]);
        setPeerStreams((prev) => ({ ...prev, [peerId]: stream }));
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
        // Handle offer glare cleanly by rolling back local offer if needed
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

    // Deterministic initial offer (higher socket.id initiates)
    for (const peerId of remotePeerIds) {
      if (!pcs.has(peerId) && socket.id && socket.id > peerId) {
        const pc = getOrCreatePC(peerId);
        void pc
          .createOffer({ offerToReceiveAudio: true })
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

  return peerStreams;
}
