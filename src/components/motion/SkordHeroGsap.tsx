"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";

/**
 * Lightweight GSAP architectural light & grid motion for mobile and low-GPU machines (0 KB Three.js).
 */
export default function SkordHeroGsap() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.to(".skord-glow-beam", {
          xPercent: 8,
          yPercent: -6,
          duration: 5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.to(".skord-arch-slab", {
          y: -14,
          duration: 3.2,
          stagger: 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="skord-glow-beam absolute -top-24 end-0 h-[420px] w-[420px] rounded-full bg-[#E5C07B]/18 blur-[120px]" />
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-50"
      >
        <g stroke="#F4EFE6" strokeOpacity="0.14" strokeWidth="1">
          <line x1="200" y1="0" x2="200" y2="500" />
          <line x1="420" y1="0" x2="420" y2="500" />
          <line x1="640" y1="0" x2="640" y2="500" />
          <line x1="0" y1="180" x2="800" y2="180" />
          <line x1="0" y1="340" x2="800" y2="340" />
        </g>

        <rect
          className="skord-arch-slab"
          x="450"
          y="70"
          width="96"
          height="240"
          fill="#26221E"
          stroke="#F4EFE6"
          strokeOpacity="0.16"
        />
        <rect
          className="skord-arch-slab"
          x="568"
          y="40"
          width="96"
          height="290"
          fill="#D6C7B2"
          fillOpacity="0.18"
          stroke="#F4EFE6"
          strokeOpacity="0.28"
        />
        <rect
          className="skord-arch-slab"
          x="684"
          y="100"
          width="52"
          height="190"
          fill="#4F46E5"
          fillOpacity="0.35"
          stroke="#818CF8"
          strokeOpacity="0.5"
        />
      </svg>
    </div>
  );
}
