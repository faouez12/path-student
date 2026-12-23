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
 * Native WebRTC peer-to-peer mesh signaled over Socket.io.
 * Sends and receives:
 * - Microphone audio (`peerAudioStreams`) → routed through `useSpatialAudio()`
 * - Webcam bubble video (`peerVideoStreams`) → floated above each avatar's head
 * - PC screen share video (`peerScreenStreams`) → rendered live on the 3D room TV
 */
export function useWebRTCMesh({
  socketRef,
  remotePeerIds,
  localAudioStream,
  localVideoStream,
  localScreenStream,
  connected,
}: {
  socketRef: React.RefObject<Socket | null>;
  remotePeerIds: string[];
  localAudioStream: MediaStream | null;
  localVideoStream: MediaStream | null;
  localScreenStream: MediaStream | null;
  connected: boolean;
}) {
  const pcsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const audioSendersRef = useRef<Map<string, RTCRtpSender>>(new Map());
  const camSendersRef = useRef<Map<string, RTCRtpSender>>(new Map());
  const screenSendersRef = useRef<Map<string, RTCRtpSender>>(new Map());

  const localAudioRef = useRef<MediaStream | null>(localAudioStream);
  const localVideoRef = useRef<MediaStream | null>(localVideoStream);
  const localScreenRef = useRef<MediaStream | null>(localScreenStream);

  // Maps remote video track IDs -> whether they belong to screen share
  const screenTrackIdsRef = useRef<Set<string>>(new Set());

  const [peerAudioStreams, setPeerAudioStreams] = useState<Record<string, MediaStream>>({});
  const [peerVideoStreams, setPeerVideoStreams] = useState<Record<string, MediaStream>>({});
  const [peerScreenStreams, setPeerScreenStreams] = useState<Record<string, MediaStream>>({});

  // Register incoming screen-share trackId whenever Socket.io delivers `tv-share`
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !connected) return;

    const onTvShare = (payload: {
      presenterId?: string;
      videoTrackId?: string | null;
      active?: boolean;
    }) => {
      if (!payload?.presenterId) return;
      if (payload.active && payload.videoTrackId) {
        screenTrackIdsRef.current.add(payload.videoTrackId);
        // If track already arrived as a cam bubble, promote it to screen stream
        setPeerVideoStreams((prev) => {
          const existing = prev[payload.presenterId!];
          if (existing && existing.getVideoTracks()[0]?.id === payload.videoTrackId) {
            const next = { ...prev };
            delete next[payload.presenterId!];
            setPeerScreenStreams((sp) => ({ ...sp, [payload.presenterId!]: existing }));
            return next;
          }
          return prev;
        });
      } else if (!payload.active) {
        setPeerScreenStreams((prev) => {
          if (!(payload.presenterId! in prev)) return prev;
          const next = { ...prev };
          delete next[payload.presenterId!];
          return next;
        });
      }
    };

    socket.on("tv-share", onTvShare);
    return () => {
      socket.off("tv-share", onTvShare);
    };
  }, [connected, socketRef]);

  const syncSender = (
    senderMap: Map<string, RTCRtpSender>,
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
      const sender = senderMap.get(peerId);
      if (sender) {
        void sender.replaceTrack(newTrack).catch(() => {});
      } else if (newTrack && stream) {
        const added = pc.addTrack(newTrack, stream);
        senderMap.set(peerId, added);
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
    syncSender(audioSendersRef.current, "audio", localAudioStream);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localAudioStream, socketRef]);

  useEffect(() => {
    localVideoRef.current = localVideoStream;
    syncSender(camSendersRef.current, "video", localVideoStream);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localVideoStream, socketRef]);

  useEffect(() => {
    localScreenRef.current = localScreenStream;
    syncSender(screenSendersRef.current, "video", localScreenStream);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localScreenStream, socketRef]);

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
      audioSendersRef.current.delete(peerId);
      camSendersRef.current.delete(peerId);
      screenSendersRef.current.delete(peerId);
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
      setPeerScreenStreams((prev) => {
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
        const t = localAudioRef.current.getAudioTracks()[0];
        if (t) {
          audioSendersRef.current.set(peerId, pc.addTrack(t, localAudioRef.current));
        }
      }
      if (localVideoRef.current) {
        const t = localVideoRef.current.getVideoTracks()[0];
        if (t) {
          camSendersRef.current.set(peerId, pc.addTrack(t, localVideoRef.current));
        }
      }
      if (localScreenRef.current) {
        const t = localScreenRef.current.getVideoTracks()[0];
        if (t) {
          screenSendersRef.current.set(peerId, pc.addTrack(t, localScreenRef.current));
        }
      }

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit("webrtc-ice", { to: peerId, candidate: e.candidate });
        }
      };

      pc.ontrack = (e) => {
        const track = e.track;
        const stream = new MediaStream([track]);
        if (track.kind === "audio") {
          setPeerAudioStreams((prev) => ({ ...prev, [peerId]: stream }));
        } else if (track.kind === "video") {
          if (screenTrackIdsRef.current.has(track.id)) {
            setPeerScreenStreams((prev) => ({ ...prev, [peerId]: stream }));
            track.onended = () => {
              setPeerScreenStreams((prev) => {
                if (!(peerId in prev)) return prev;
                const next = { ...prev };
                delete next[peerId];
                return next;
              });
            };
          } else {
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

  return { peerAudioStreams, peerVideoStreams, peerScreenStreams };
}
