"use client";

import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { SplitText } from "gsap/SplitText";
import { ArrowDown, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";

if (typeof window !== "undefined") {
  gsap.registerPlugin(Observer, SplitText);
}

export type WelcomeSlide = {
  eyebrow: string;
  heading: string;
  subcopy: string;
};

export type WelcomeCopy = {
  skipBtn: string;
  scrollHint: string;
  enterBtn: string;
  slides: WelcomeSlide[];
};

const SLIDE_IMAGES = [
  "/images/skord-it-studio.jpg",
  "/images/partners/partner-1.jpg",
  "/images/skord-hero.jpg",
];

/**
 * Fullscreen Skørd welcome chapter sequence using GSAP Observer + SplitText.
 */
export function WelcomeObserverExperience({
  locale,
  copy,
}: {
  locale: SupportedLocale;
  copy: WelcomeCopy;
}) {
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const containerRef = useRef<HTMLDivElement>(null);
  const currentIndexRef = useRef<number>(-1);
  const animatingRef = useRef<boolean>(false);
  const gotoSectionRef = useRef<((index: number, direction: number) => void) | null>(
    null
  );

  const [activeSlide, setActiveSlide] = useState(0);

  const handleSelectSlide = useCallback((index: number) => {
    if (animatingRef.current || !gotoSectionRef.current) return;
    const prev = currentIndexRef.current;
    if (index === prev) return;
    const direction = index > prev ? 1 : -1;
    gotoSectionRef.current(index, direction);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>(".welcome-section")
    );
    const images = Array.from(
      container.querySelectorAll<HTMLElement>(".welcome-bg")
    );
    const headings = Array.from(
      container.querySelectorAll<HTMLElement>(".welcome-heading")
    );
    const outerWrappers = Array.from(
      container.querySelectorAll<HTMLElement>(".welcome-outer")
    );
    const innerWrappers = Array.from(
      container.querySelectorAll<HTMLElement>(".welcome-inner")
    );

    if (sections.length === 0) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let splits: SplitText[] = [];
    let observerInstance: Observer | null = null;
    let activeTimeline: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(sections[0], { autoAlpha: 1, zIndex: 1 });
        currentIndexRef.current = 0;
        gotoSectionRef.current = (index: number) => {
          const safeIdx = gsap.utils.wrap(0, sections.length)(index);
          sections.forEach((s, idx) =>
            gsap.set(s, { autoAlpha: idx === safeIdx ? 1 : 0, zIndex: idx === safeIdx ? 1 : 0 })
          );
          currentIndexRef.current = safeIdx;
          setActiveSlide(safeIdx);
        };
        return;
      }

      splits = headings.map(
        (heading) =>
          new SplitText(heading, {
            type: isRtl ? "words,lines" : "chars,words,lines",
            linesClass: "overflow-hidden",
          })
      );

      const wrap = gsap.utils.wrap(0, sections.length);

      gsap.set(outerWrappers, { yPercent: 100 });
      gsap.set(innerWrappers, { yPercent: -100 });

      function gotoSection(index: number, direction: number) {
        const nextIndex = wrap(index);
        animatingRef.current = true;
        const fromTop = direction === -1;
        const dFactor = fromTop ? -1 : 1;

        activeTimeline?.kill();
        const tl = gsap.timeline({
          defaults: { duration: 1.05, ease: "power2.inOut" },
          onComplete: () => {
            animatingRef.current = false;
          },
        });
        activeTimeline = tl;

        const prevIndex = currentIndexRef.current;
        if (prevIndex >= 0) {
          gsap.set(sections[prevIndex], { zIndex: 0 });
          tl.to(images[prevIndex], { yPercent: -15 * dFactor }).set(
            sections[prevIndex],
            { autoAlpha: 0 }
          );
        }

        gsap.set(sections[nextIndex], { autoAlpha: 1, zIndex: 1 });
        tl.fromTo(
          [outerWrappers[nextIndex], innerWrappers[nextIndex]],
          { yPercent: (i: number) => (i ? -100 * dFactor : 100 * dFactor) },
          { yPercent: 0 },
          0
        ).fromTo(
          images[nextIndex],
          { yPercent: 15 * dFactor },
          { yPercent: 0 },
          0
        );

        const splitTargets = isRtl
          ? splits[nextIndex].words
          : splits[nextIndex].chars;

        tl.fromTo(
          splitTargets,
          {
            autoAlpha: 0,
            yPercent: 130 * dFactor,
          },
          {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: {
              each: isRtl ? 0.06 : 0.02,
              from: isRtl ? "start" : "random",
            },
          },
          0.18
        );

        currentIndexRef.current = nextIndex;
        setActiveSlide(nextIndex);
      }

      gotoSectionRef.current = gotoSection;

      observerInstance = Observer.create({
        target: container,
        type: "wheel,touch,pointer",
        wheelSpeed: -1,
        onDown: () => {
          if (!animatingRef.current) {
            gotoSection(currentIndexRef.current - 1, -1);
          }
        },
        onUp: () => {
          if (!animatingRef.current) {
            gotoSection(currentIndexRef.current + 1, 1);
          }
        },
        tolerance: 12,
        preventDefault: true,
        ignore: "a, button",
      });

      gotoSection(0, 1);
    }, containerRef);

    return () => {
      observerInstance?.kill();
      activeTimeline?.kill();
      for (const s of splits) {
        s.revert();
      }
      gotoSectionRef.current = null;
      ctx.revert();
    };
  }, [isRtl]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 overflow-hidden bg-[#141210] text-[#F6F2E5]"
    >
      {/* Top Bar + Mandatory Escape Hatch */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="inline-flex items-center gap-2 border border-[#F6F2E5]/25 bg-[#141210]/70 px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F6F2E5] backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#957D83]" aria-hidden="true" />
          PathStudent
        </span>

        <Link
          href="/onboarding"
          className="pointer-events-auto inline-flex min-h-10 items-center gap-2 border border-[#F6F2E5]/35 bg-[#141210]/85 px-4 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] backdrop-blur-sm transition-colors hover:border-[#957D83] hover:bg-[#957D83]"
        >
          <span>{copy.skipBtn}</span>
          <ArrowIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 3 Fullscreen Animated Slides */}
      {copy.slides.map((slide, idx) => (
        <section
          key={slide.eyebrow}
          className="welcome-section invisible fixed inset-0 h-full w-full"
        >
          <div className="welcome-outer h-full w-full overflow-hidden">
            <div className="welcome-inner h-full w-full overflow-hidden">
              <div
                className="welcome-bg relative flex h-full w-full items-center justify-center bg-cover bg-center px-6 sm:px-12"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(20,18,16,0.58) 0%, rgba(20,18,16,0.82) 100%), url(${SLIDE_IMAGES[idx % SLIDE_IMAGES.length]})`,
                }}
              >
                <div className="relative z-10 mx-auto max-w-4xl space-y-5 text-center">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#957D83]">
                    {slide.eyebrow}
                  </p>

                  <h1 className="welcome-heading font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#F6F2E5] sm:text-6xl lg:text-7xl">
                    {slide.heading}
                  </h1>

                  <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#F6F2E5]/85 sm:text-base">
                    {slide.subcopy}
                  </p>

                  {idx === copy.slides.length - 1 ? (
                    <div className="pt-4">
                      <Link
                        href="/onboarding"
                        className="inline-flex min-h-12 items-center gap-2 bg-[#957D83] px-8 text-xs font-bold uppercase tracking-[0.14em] text-[#F6F2E5] transition-colors hover:bg-[#F6F2E5] hover:text-[#141210]"
                      >
                        <span>{copy.enterBtn}</span>
                        <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={() => handleSelectSlide(idx + 1)}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[#F6F2E5]/40 bg-black/35 px-5 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] backdrop-blur-sm hover:border-[#F6F2E5] hover:bg-[#957D83]"
                      >
                        <span>0{idx + 2}</span>
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* Bottom Dots + Scroll Hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-3 px-6">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {copy.slides.map((slide, idx) => (
            <button
              key={slide.eyebrow}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => handleSelectSlide(idx)}
              className={cn(
                "h-2.5 cursor-pointer transition-all",
                activeSlide === idx
                  ? "w-8 bg-[#957D83]"
                  : "w-2.5 bg-[#F6F2E5]/40 hover:bg-[#F6F2E5]"
              )}
            />
          ))}
        </div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-[#F6F2E5]/60">
          {copy.scrollHint}
        </p>
      </div>
    </div>
  );
}
