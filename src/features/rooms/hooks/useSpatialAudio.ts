"use client";

import { useEffect, useRef } from "react";
import type { RemotePeerState, RoomId } from "../components/MeetingRoomScene";
import { computeAudioRoute } from "../lib/audio-routing";

type PeerAudioChain = {
  stream: MediaStream;
  source: MediaStreamAudioSourceNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  sink: HTMLAudioElement;
};

/**
 * Lightweight Web Audio API mixer hook that applies the campus Acoustic Zone Matrix
 * to every incoming remote peer MediaStream:
 *   Remote MediaStream → BiquadFilterNode (muffled doorway leak) → GainNode → Destination
 *
 * Includes a silent muted `<audio>` sink element per peer so Chromium always keeps
 * decoding WebRTC audio frames into `AudioContext.createMediaStreamSource()`.
 * Supports a master `deafened` toggle so users can Hear / Mute Speakers anytime.
 */
export function useSpatialAudio({
  listenerPosRef,
  remotePeers,
  peerStreams,
  openDoors,
  lockedDoors,
  deafened = false,
}: {
  listenerPosRef: React.RefObject<[number, number, number]>;
  remotePeers: RemotePeerState[];
  peerStreams: Record<string, MediaStream>;
  openDoors: Record<RoomId, boolean>;
  lockedDoors: Record<RoomId, boolean>;
  deafened?: boolean;
}) {
  const ctxRef = useRef<AudioContext | null>(null);
  const chainsRef = useRef<Map<string, PeerAudioChain>>(new Map());
  const peersRef = useRef(remotePeers);
  const openDoorsRef = useRef(openDoors);
  const lockedDoorsRef = useRef(lockedDoors);
  const deafenedRef = useRef(deafened);

  useEffect(() => {
    peersRef.current = remotePeers;
  }, [remotePeers]);

  useEffect(() => {
    openDoorsRef.current = openDoors;
  }, [openDoors]);

  useEffect(() => {
    lockedDoorsRef.current = lockedDoors;
  }, [lockedDoors]);

  useEffect(() => {
    deafenedRef.current = deafened;
  }, [deafened]);

  // Resume AudioContext on any user gesture (required by browsers)
  useEffect(() => {
    const resume = () => {
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        void ctxRef.current.resume().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    window.addEventListener("touchstart", resume, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
      window.removeEventListener("touchstart", resume);
    };
  }, []);

  // Attach / detach incoming peer audio streams cleanly
  useEffect(() => {
    const streamEntries = Object.entries(peerStreams);
    if (streamEntries.length === 0) return;

    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      ctxRef.current = new AudioCtx();
    }

    const ctx = ctxRef.current;
    const chains = chainsRef.current;

    for (const [peerId, chain] of chains.entries()) {
      const active = peerStreams[peerId];
      if (!active || active !== chain.stream) {
        try {
          chain.source.disconnect();
          chain.filter.disconnect();
          chain.gain.disconnect();
          chain.sink.srcObject = null;
        } catch {
          // Ignore already disconnected nodes
        }
        chains.delete(peerId);
      }
    }

    for (const [peerId, stream] of streamEntries) {
      if (chains.has(peerId) || stream.getAudioTracks().length === 0) continue;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }

      // Silent muted audio sink keeps Chromium decoding remote WebRTC audio tracks
      const sink = document.createElement("audio");
      sink.srcObject = stream;
      sink.autoplay = true;
      sink.muted = true;
      sink.setAttribute("playsinline", "true");
      void sink.play().catch(() => {});

      const source = ctx.createMediaStreamSource(stream);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 20000;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      chains.set(peerId, { stream, source, filter, gain, sink });
    }
  }, [peerStreams]);

  // Smoothly update gains & low-pass cutoffs at ~10 Hz
  useEffect(() => {
    const timer = window.setInterval(() => {
      const ctx = ctxRef.current;
      const chains = chainsRef.current;
      if (!ctx || chains.size === 0) return;

      const now = ctx.currentTime;
      const listenerPos = listenerPosRef.current;
      const open = openDoorsRef.current;
      const locked = lockedDoorsRef.current;
      const isDeaf = deafenedRef.current;
      const peerMap = new Map(peersRef.current.map((p) => [p.id, p]));

      for (const [peerId, chain] of chains.entries()) {
        if (isDeaf) {
          chain.gain.gain.linearRampToValueAtTime(0, now + 0.08);
          continue;
        }
        const peer = peerMap.get(peerId);
        if (!peer) {
          chain.gain.gain.linearRampToValueAtTime(0, now + 0.08);
          continue;
        }
        const route = computeAudioRoute(listenerPos, peer.position, open, locked);
        chain.gain.gain.linearRampToValueAtTime(route.gain, now + 0.08);
        chain.filter.frequency.linearRampToValueAtTime(route.lowPassHz, now + 0.08);
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [listenerPosRef]);

  useEffect(() => {
    const chains = chainsRef.current;
    return () => {
      for (const chain of chains.values()) {
        try {
          chain.source.disconnect();
          chain.filter.disconnect();
          chain.gain.disconnect();
          chain.sink.srcObject = null;
        } catch {
          // Ignore
        }
      }
      chains.clear();
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);
}
