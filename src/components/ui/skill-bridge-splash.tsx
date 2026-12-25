"use client";

import { useEffect, useState } from "react";

const BRAND_NAME = "SKILL BRIDGE";
// Module-level flag: replays on every fresh load / refresh, skips on internal SPA route returns
let hasPlayedSplash = false;

function rand(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Forge-inspired first-visit splash intro for Skill Bridge.
 * Plays ONLY once per browser tab session (stored in sessionStorage),
 * skips on reduced-motion / click / keypress, and requires zero extra packages.
 */
export function SkillBridgeSplash({ onComplete }: { onComplete?: () => void } = {}) {
  const [phase, setPhase] = useState<"check" | "play" | "exit" | "done">("check");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const timers: number[] = [];
    if (prefersReduced || isMobile || hasPlayedSplash) {
      timers.push(
        window.setTimeout(() => {
          setPhase("done");
          onComplete?.();
        }, 0)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    const markSeen = () => {
      hasPlayedSplash = true;
    };

    timers.push(window.setTimeout(() => setPhase("play"), 0));
    timers.push(
      window.setTimeout(() => {
        markSeen();
        setPhase("exit");
        onComplete?.();
      }, 2100)
    );
    timers.push(window.setTimeout(() => setPhase("done"), 2700));

    const skip = () => {
      markSeen();
      timers.forEach((id) => window.clearTimeout(id));
      setPhase("exit");
      onComplete?.();
      window.setTimeout(() => setPhase("done"), 350);
    };

    window.addEventListener("keydown", skip, { once: true });
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("keydown", skip);
    };
  }, [onComplete]);

  if (phase === "check" || phase === "done") return null;

  const letters = BRAND_NAME.split("");

  return (
    <div
      aria-hidden
      onClick={() => {
        setPhase("exit");
        onComplete?.();
        window.setTimeout(() => setPhase("done"), 350);
      }}
      className={`fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-[#111315] transition-opacity duration-500 ${
        phase === "exit" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <style>{`
        @keyframes sb-strike {
          0% {
            opacity: 0;
            transform: translateY(-0.36em) scaleY(1.16) scaleX(0.92);
            color: #E6FFFA;
            text-shadow: 0 0 32px rgba(94,234,212,0.95);
          }
          28% {
            opacity: 1;
            transform: translateY(0) scaleY(0.84) scaleX(1.1);
            color: #5EEAD4;
            text-shadow: 0 0 24px rgba(20,184,166,0.85);
          }
          65% {
            color: #14B8A6;
            text-shadow: 0 0 10px rgba(15,118,110,0.45);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            color: #F8F7F4;
            text-shadow: 0 0 0 rgba(15,118,110,0);
          }
        }
        @keyframes sb-spark-fly {
          0% { opacity: 0; transform: translate(0, 0) scale(1); }
          12% { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--sx), var(--sy)) scale(0.3); }
        }
        @keyframes sb-dot-drop {
          0% { opacity: 0; transform: translateY(-1.3em); }
          70% { opacity: 1; transform: translateY(0); }
          85% { transform: translateY(-0.08em); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Emerald ambient heat behind wordmark */}
      <div
        className="pointer-events-none absolute h-[60vmin] w-[60vmin] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(20,184,166,0.18) 0%, rgba(15,118,110,0.06) 42%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative flex items-baseline font-[family-name:var(--font-display)] text-5xl font-bold uppercase tracking-[-0.03em] text-[#F8F7F4] sm:text-7xl lg:text-8xl">
          {/* Anvil baseline */}
          <span className="absolute inset-x-[-4%] bottom-[0.04em] h-px bg-white/15" />

          {letters.map((ch, idx) => (
            <span key={idx} className="relative inline-block">
              <span
                className="inline-block origin-bottom opacity-0"
                style={{
                  animation: `sb-strike 0.72s cubic-bezier(0.22,1,0.36,1) ${idx * 0.08}s forwards`,
                }}
              >
                {ch === " " ? "\u00A0" : ch}
              </span>

              {ch !== " " &&
                [0, 1, 2].map((s) => {
                  const angle = -Math.PI * (0.15 + 0.7 * rand(idx * 17 + s * 7));
                  const dist = 28 + 44 * rand(idx * 11 + s * 13);
                  return (
                    <span
                      key={s}
                      className="pointer-events-none absolute bottom-[0.12em] left-1/2 h-1.5 w-1.5 rounded-full bg-[#5EEAD4] opacity-0 shadow-[0_0_8px_#14B8A6]"
                      style={
                        {
                          "--sx": `${Math.cos(angle) * dist}px`,
                          "--sy": `${Math.sin(angle) * dist + 22}px`,
                          animation: `sb-spark-fly 0.55s ease-out ${idx * 0.08 + 0.14}s forwards`,
                        } as React.CSSProperties
                      }
                    />
                  );
                })}
            </span>
          ))}

          {/* Molten emerald period */}
          <span
            className="inline-block text-[#14B8A6] opacity-0 drop-shadow-[0_0_16px_rgba(20,184,166,0.9)]"
            style={{
              animation: `sb-dot-drop 0.5s ease-in ${letters.length * 0.08 + 0.08}s forwards`,
            }}
          >
            .
          </span>
        </div>

        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.28em] text-[#F8F7F4]/60">
          Real Jobs · Roadmaps · Matching
        </p>
      </div>
    </div>
  );
}
