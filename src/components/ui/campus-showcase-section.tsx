"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Hand, Move3d, Play, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CampusPreviewPreset,
  DemoNearPrompt,
} from "@/features/rooms/components/CampusPreviewCanvas";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const CampusPreviewCanvas = dynamic(
  () =>
    import("@/features/rooms/components/CampusPreviewCanvas").then(
      (m) => m.CampusPreviewCanvas,
    ),
  { ssr: false },
);

interface CampusShowcaseSectionProps {
  locale: "fr" | "ar" | "en";
}

export function CampusShowcaseSection({ locale }: CampusShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const mobileMoveRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [preset, setPreset] = useState<CampusPreviewPreset>("hall");
  const [walkMode, setWalkMode] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [isSitting, setIsSitting] = useState(false);
  const [nearPrompt, setNearPrompt] = useState<DemoNearPrompt>("none");
  const [shouldMountCanvas, setShouldMountCanvas] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const sync = () => setIsTouchDevice(mql.matches);
    const rafId = window.requestAnimationFrame(sync);
    mql.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      mql.removeEventListener("change", sync);
    };
  }, []);

  const handleSitToggle = useCallback(() => {
    setIsSitting((prev) => !prev);
  }, []);

  const exitWalkMode = useCallback(() => {
    mobileMoveRef.current = { x: 0, y: 0 };
    joyOriginRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    setWalkMode(false);
    setIsSitting(false);
    setHandRaised(false);
    setNearPrompt("none");
  }, []);

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joyOriginRef.current) return;
    const maxR = 30;
    let dx = e.clientX - joyOriginRef.current.x;
    let dy = e.clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    mobileMoveRef.current = { x: dx / maxR, y: dy / maxR };
  };

  const handleJoyEnd = () => {
    joyOriginRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    mobileMoveRef.current = { x: 0, y: 0 };
  };

  // AZERTY shortcut: A raises/lowers hand, Escape exits walk mode
  useEffect(() => {
    if (!walkMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "a") {
        setHandRaised((prev) => !prev);
      } else if (e.key === "Escape") {
        exitWalkMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [walkMode, exitWalkMode]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldMountCanvas(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mql.matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".sb-campus-line", {
        yPercent: 105,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          toggleActions: "play none none none",
        },
      });

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -6, scale: 1.1 },
          {
            yPercent: 6,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const copy =
    locale === "fr"
      ? {
          eyebrow: "02 · Campus 3D en direct",
          headlineA: "Même salle.",
          headlineB: "N'importe quelle ville.",
          body: "Essayez de marcher dans un aperçu réel de notre campus — ou entrez dans la version complète avec voix spatiale, caméra et écran partagé.",
          cta: "Entrer dans le Campus 3D",
          tryWalk: "Essayer la démo",
          exitDemo: "Quitter",
          dragHint: "Glisser pour tourner 360°",
          walkHintDesktop: "Z Q S D ou clic sol · A lever la main · E s'asseoir",
          raiseHand: "Lever la main",
          lowerHand: "Baisser la main",
          sitLabel: "S'asseoir",
          standLabel: "Se lever",
          tvPrompt: "Partagez votre écran en direct dans le Campus complet",
          presets: [
            { id: "hall" as const, label: "Hall Central" },
            { id: "boardroom" as const, label: "Boardroom" },
            { id: "study" as const, label: "Study Lounge" },
          ],
          captionLeft: "Démo interactive 3D",
          captionRight: "Voix · Caméra · Écran partagé · Salles privées",
        }
      : locale === "ar"
        ? {
            eyebrow: "02 · الحرم ثلاثي الأبعاد",
            headlineA: "نفس القاعة.",
            headlineB: "من أي مدينة.",
            body: "جرّب المشي داخل نسخة تجريبية من حرمنا الافتراضي — أو ادخل النسخة الكاملة مع الصوت والكاميرا ومشاركة الشاشة.",
            cta: "ادخل الحرم 3D",
            tryWalk: "جرّب العرض",
            exitDemo: "خروج",
            dragHint: "اسحب للدوران 360°",
            walkHintDesktop: "ZQSD أو اضغط على الأرض · A رفع اليد · E جلوس",
            raiseHand: "رفع اليد",
            lowerHand: "خفض اليد",
            sitLabel: "جلوس",
            standLabel: "وقوف",
            tvPrompt: "شارك شاشتك مباشرة داخل الحرم الكامل",
            presets: [
              { id: "hall" as const, label: "البهو الرئيسي" },
              { id: "boardroom" as const, label: "قاعة الاجتماعات" },
              { id: "study" as const, label: "قاعة الدراسة" },
            ],
            captionLeft: "تجربة تفاعلية ثلاثية الأبعاد",
            captionRight: "صوت · كاميرا · مشاركة شاشة · غرف خاصة",
          }
        : {
            eyebrow: "02 · Live 3D Campus",
            headlineA: "Same room.",
            headlineB: "Any city.",
            body: "Try walking inside a live miniature of our campus right here — or enter the full room for spatial voice, webcam bubbles, and shared TV screen.",
            cta: "Enter 3D Campus",
            tryWalk: "Try Demo",
            exitDemo: "Exit demo",
            dragHint: "Drag to orbit 360°",
            walkHintDesktop: "Z Q S D or click floor · A raise hand · E sit",
            raiseHand: "Raise hand",
            lowerHand: "Lower hand",
            sitLabel: "Sit",
            standLabel: "Stand",
            tvPrompt: "Share screen & talk live inside the full Campus",
            presets: [
              { id: "hall" as const, label: "Center Hall" },
              { id: "boardroom" as const, label: "Boardroom" },
              { id: "study" as const, label: "Study Lounge" },
            ],
            captionLeft: "Interactive 3D demo",
            captionRight: "Voice · Webcam · Shared TV · Private rooms",
          };

  return (
    <section
      ref={sectionRef}
      id="campus-3d"
      className="relative w-full overflow-hidden bg-[#E9F0ED] py-24 text-[#111315] sm:py-32"
    >
      {/* Matching Copenhagen glass atrium & bridge backdrop with subtle depth-of-field blur & parallax */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{ filter: "blur(3px) saturate(0.84)" }}
      >
        <Image
          src="/images/about-bg/02-atrium.webp"
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(232,240,237,0.84)_0%,rgba(236,242,240,0.74)_50%,rgba(230,239,236,0.86)_100%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <div className="grid gap-10 border-t border-[#111315]/15 pt-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              {copy.eyebrow}
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.6rem,5.8vw,5rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#111315]">
              <span className="block overflow-hidden">
                <span className="sb-campus-line block">{copy.headlineA}</span>
              </span>
              <span className="block overflow-hidden text-[#0F766E]">
                <span className="sb-campus-line block">{copy.headlineB}</span>
              </span>
            </h2>
          </div>

          <div className="space-y-6 lg:col-span-5 lg:pb-1">
            <p className="max-w-md text-sm leading-relaxed text-[#111315]/75 sm:text-base">
              {copy.body}
            </p>
            <Link
              href="/rooms"
              className="group inline-flex items-center gap-2 border-b border-[#111315] pb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#111315] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <span>{copy.cta}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Interactive 3D Campus Viewport */}
        <div className="mt-12 sm:mt-14">
          <div
            id="campus-demo-frame"
            className="relative h-[340px] w-full overflow-hidden border border-[#111315]/12 bg-[#EEF2F0] sm:h-[560px]"
          >
            {shouldMountCanvas ? (
              <CampusPreviewCanvas
                preset={preset}
                walkMode={walkMode}
                handRaised={handRaised}
                isSitting={isSitting}
                mobileMoveRef={mobileMoveRef}
                onNearPromptChange={setNearPrompt}
                onSitToggle={handleSitToggle}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-[0.18em] text-[#111315]/70">
                Loading 3D Campus
              </div>
            )}

            {/* Single animated Try Demo button (orbit mode) OR Exit Demo (walk mode) */}
            {!walkMode ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-16 flex justify-center sm:bottom-20">
                <div className="relative inline-flex items-center justify-center">
                  {/* Soft breathing outer ring inviting a click */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 animate-pulse border-2 border-[#0F766E]/55"
                  />
                  <button
                    type="button"
                    onClick={() => setWalkMode(true)}
                    className="pointer-events-auto group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden bg-[#111315] px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#F8F7F4] shadow-[0_20px_44px_-10px_rgba(17,19,21,0.6)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#0F766E] active:scale-95"
                  >
                    {/* Crisp light sweep gliding across on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-[420%]"
                    />
                    <Play className="relative h-4 w-4 fill-current text-[#5eead4] transition-transform duration-300 group-hover:scale-125 group-hover:text-[#F8F7F4]" />
                    <span className="relative">{copy.tryWalk}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="absolute right-4 top-4">
                <button
                  type="button"
                  onClick={exitWalkMode}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#111315] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F8F7F4] shadow-lg transition-colors hover:bg-[#0F766E]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{copy.exitDemo}</span>
                </button>
              </div>
            )}

            {/* Bottom-left: Orbit drag hint OR Desktop keyboard hint OR Phone Touch Joystick */}
            {!walkMode ? (
              <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 bg-[#F8F7F4]/90 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111315]/80 backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>{copy.dragHint}</span>
              </div>
            ) : isTouchDevice ? (
              <div
                onPointerDown={handleJoyStart}
                onPointerMove={handleJoyMove}
                onPointerUp={handleJoyEnd}
                onPointerCancel={handleJoyEnd}
                aria-label="Touch joystick"
                className="absolute bottom-4 left-4 flex h-24 w-24 touch-none select-none items-center justify-center rounded-full border border-[#111315]/20 bg-[#F8F7F4]/65 shadow-lg backdrop-blur-md"
              >
                <div
                  className="h-10 w-10 rounded-full bg-[#0F766E] shadow-md transition-transform duration-75"
                  style={{
                    transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
                  }}
                />
              </div>
            ) : (
              <div className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 bg-[#F8F7F4]/90 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111315]/80 backdrop-blur-sm">
                <Move3d className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>{copy.walkHintDesktop}</span>
              </div>
            )}

            {/* Bottom-right tabs (orbit mode) OR live micro-actions (walk mode) */}
            {!walkMode ? (
              <div className="absolute bottom-4 right-4 flex flex-wrap gap-1.5">
                {copy.presets.map((tab) => {
                  const active = preset === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreset(tab.id)}
                      className={cn(
                        "cursor-pointer px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
                        active
                          ? "bg-[#111315] text-[#F8F7F4]"
                          : "bg-[#F8F7F4]/85 text-[#111315]/75 backdrop-blur-sm hover:bg-[#0F766E] hover:text-[#F8F7F4]",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="absolute bottom-4 right-4 flex flex-col items-end gap-1.5 sm:flex-row sm:items-center">
                {nearPrompt === "tv" && (
                  <Link
                    href="/rooms"
                    className="inline-flex items-center gap-1.5 bg-[#0F766E] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#111315]"
                  >
                    <span>{copy.tvPrompt}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}

                {(isTouchDevice || nearPrompt === "bench" || isSitting) && (
                  <button
                    type="button"
                    onClick={handleSitToggle}
                    className="cursor-pointer bg-[#111315] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
                  >
                    {isSitting ? copy.standLabel : copy.sitLabel}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setHandRaised((prev) => !prev)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors",
                    handRaised
                      ? "bg-[#0F766E] text-[#F8F7F4]"
                      : "bg-[#F8F7F4]/90 text-[#111315] backdrop-blur-sm hover:bg-[#0F766E] hover:text-[#F8F7F4]",
                  )}
                >
                  <Hand className="h-3.5 w-3.5" />
                  <span>{handRaised ? copy.lowerHand : copy.raiseHand}</span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#111315]/15 pb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#111315]/55">
            <span>{copy.captionLeft}</span>
            <span>{copy.captionRight}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
