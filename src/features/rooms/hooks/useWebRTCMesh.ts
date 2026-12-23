"use client";

import { useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

type TrackKindLabel = "cam" | "screen";

/**
 * Native WebRTC peer-to-peer mesh signaled over Socket.io.
 * Sends `trackMeta: { [trackId]: "cam" | "screen" }` inside EVERY offer & answer so
 * receivers (including late-joining phones!) ALWAYS classify webcam bubbles vs. 3D TV
 * screen shares deterministically BEFORE `ontrack` even fires.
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

  const trackMetaRef = useRef<Map<string, TrackKindLabel>>(new Map());

  const [peerAudioStreams, setPeerAudioStreams] = useState<Record<string, MediaStream>>({});
  const [peerVideoStreams, setPeerVideoStreams] = useState<Record<string, MediaStream>>({});
  const [peerScreenStreams, setPeerScreenStreams] = useState<Record<string, MediaStream>>({});

  const buildLocalTrackMeta = (): Record<string, TrackKindLabel> => {
    const meta: Record<string, TrackKindLabel> = {};
    const camId = localVideoRef.current?.getVideoTracks()[0]?.id;
    const screenId = localScreenRef.current?.getVideoTracks()[0]?.id;
    if (camId) meta[camId] = "cam";
    if (screenId) meta[screenId] = "screen";
    return meta;
  };

  const applyIncomingTrackMeta = (
    peerId: string,
    trackMeta?: Record<string, TrackKindLabel>
  ) => {
    if (!trackMeta) return;
    for (const [trackId, label] of Object.entries(trackMeta)) {
      trackMetaRef.current.set(trackId, label);
      if (label === "screen") {
        // Promote track if it already arrived under cam
        setPeerVideoStreams((prev) => {
          const existing = prev[peerId];
          if (existing && existing.getVideoTracks()[0]?.id === trackId) {
            const next = { ...prev };
            delete next[peerId];
            setPeerScreenStreams((sp) => ({ ...sp, [peerId]: existing }));
            return next;
          }
          return prev;
        });
      }
    }
  };

  // Also absorb Socket.io `tv-share` track IDs (works even for replayed late-join snapshots)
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
        applyIncomingTrackMeta(payload.presenterId, {
          [payload.videoTrackId]: "screen",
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
              socket.emit("webrtc-offer", {
                to: peerId,
                offer,
                trackMeta: buildLocalTrackMeta(),
              });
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
          const isScreen = trackMetaRef.current.get(track.id) === "screen";
          if (isScreen) {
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
      trackMeta,
    }: {
      from?: string;
      offer?: RTCSessionDescriptionInit;
      trackMeta?: Record<string, TrackKindLabel>;
    }) => {
      if (!from || !offer) return;
      try {
        applyIncomingTrackMeta(from, trackMeta);
        const pc = getOrCreatePC(from);
        if (pc.signalingState !== "stable") {
          await pc.setLocalDescription({ type: "rollback" });
        }
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("webrtc-answer", {
          to: from,
          answer,
          trackMeta: buildLocalTrackMeta(),
        });
      } catch {
        // Ignore transient negotiation errors
      }
    };

    const onAnswer = async ({
      from,
      answer,
      trackMeta,
    }: {
      from?: string;
      answer?: RTCSessionDescriptionInit;
      trackMeta?: Record<string, TrackKindLabel>;
    }) => {
      if (!from || !answer) return;
      applyIncomingTrackMeta(from, trackMeta);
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
            socket.emit("webrtc-offer", {
              to: peerId,
              offer,
              trackMeta: buildLocalTrackMeta(),
            });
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
