"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck } from "lucide-react";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

type HeroGsapSvgProps = {
  centerLabel: string;
  readinessLabel: string;
  hintLabel: string;
};

/**
 * Mobile & low-GPU vector Career Compass driven by GSAP + Lenis ScrollTrigger (0 KB Three.js).
 */
export default function HeroGsapSvg({
  centerLabel,
  readinessLabel,
  hintLabel,
}: HeroGsapSvgProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.to(".gsap-outer-ring", {
          rotation: 360,
          transformOrigin: "210px 120px",
          duration: 24,
          repeat: -1,
          ease: "none",
        });

        gsap.to(".gsap-inner-ring", {
          rotation: -360,
          transformOrigin: "210px 120px",
          duration: 18,
          repeat: -1,
          ease: "none",
        });

        gsap.to(".gsap-compass-core", {
          scale: 1.06,
          transformOrigin: "210px 120px",
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".gsap-node-float", {
          y: -6,
          duration: 2.1,
          stagger: 0.25,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Subtle Lenis-coupled ScrollTrigger tilt on scroll
        gsap.to(".gsap-compass-stage", {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-[#1F2430] bg-[#090A0F] p-5 text-white shadow-xl sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/4 h-72 w-72 rounded-full bg-[#4F46E5]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 end-1/4 h-64 w-64 rounded-full bg-[#10B981]/15 blur-3xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#064E3B]/50 px-3 py-1 text-xs font-semibold text-[#6EE7B7]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {readinessLabel}
        </span>
        <span className="font-mono text-xs font-medium text-[#94A3B8]">
          LENIS · GSAP
        </span>
      </div>

      <div className="gsap-compass-stage relative z-10 my-auto flex items-center justify-center py-4">
        <svg
          viewBox="0 0 420 240"
          className="h-auto w-full max-w-[440px]"
          role="img"
          aria-label={centerLabel}
        >
          <circle
            className="gsap-outer-ring"
            cx="210"
            cy="120"
            r="98"
            fill="none"
            stroke="#1F2430"
            strokeWidth="1.75"
            strokeDasharray="8 6"
          />
          <circle
            className="gsap-inner-ring"
            cx="210"
            cy="120"
            r="68"
            fill="none"
            stroke="#6366F1"
            strokeOpacity="0.55"
            strokeWidth="1.75"
            strokeDasharray="18 8"
          />

          <g className="gsap-compass-core">
            <polygon
              points="210,64 256,92 256,148 210,176 164,148 164,92"
              fill="#4F46E5"
              fillOpacity="0.25"
              stroke="#6366F1"
              strokeWidth="2"
            />
            <circle cx="210" cy="120" r="24" fill="#4F46E5" />
            <text
              x="210"
              y="124"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="700"
            >
              70%
            </text>
          </g>

          <g className="gsap-node-float">
            <g transform="translate(88, 56)">
              <rect width="68" height="26" rx="13" fill="#1E3A8A" stroke="#2563EB" />
              <text x="34" y="17" textAnchor="middle" fill="#DBEAFE" fontSize="10" fontWeight="600">
                IT & Dev
              </text>
            </g>
          </g>
          <g className="gsap-node-float">
            <g transform="translate(268, 56)">
              <rect width="74" height="26" rx="13" fill="#312E81" stroke="#6366F1" />
              <text x="37" y="17" textAnchor="middle" fill="#E0E7FF" fontSize="10" fontWeight="600">
                Mgmt
              </text>
            </g>
          </g>
          <g className="gsap-node-float">
            <g transform="translate(82, 160)">
              <rect width="76" height="26" rx="13" fill="#064E3B" stroke="#10B981" />
              <text x="38" y="17" textAnchor="middle" fill="#D1FAE5" fontSize="10" fontWeight="600">
                Econ
              </text>
            </g>
          </g>
          <g className="gsap-node-float">
            <g transform="translate(264, 160)">
              <rect width="78" height="26" rx="13" fill="#78350F" stroke="#F59E0B" />
              <text x="39" y="17" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="600">
                +50 XP
              </text>
            </g>
          </g>
        </svg>
      </div>

      <p className="relative z-10 text-center font-mono text-[11px] text-[#94A3B8]">
        {hintLabel}
      </p>
    </div>
  );
}
