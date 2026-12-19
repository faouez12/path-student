"use client";

import { ArrowRight, Play, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface AboutCinemaSectionProps {
  locale: "fr" | "ar" | "en";
  videoSrc?: string;
  posterSrc?: string;
}

export function AboutCinemaSection({
  locale,
  videoSrc = "/videos/about.mp4",
  posterSrc = "/images/skord-hero.jpg",
}: AboutCinemaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Subtle scroll-in reveal for the video frame
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Lock scroll and support Escape key while theater modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    // Ensure playback with sound starts after user click
    const video = modalVideoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play().catch(() => {});
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const copy =
    locale === "fr"
      ? {
          eyebrow: "01 · À propos de Skill Bridge",
          headline: "De l'apprentissage à l'emploi réel.",
          body: "Des roadmaps vidéo gratuites, un profil structuré et un matching IA transparent vers des opportunités réelles en Tunisie et en remote.",
          cta: "Découvrir notre histoire",
          watchLabel: "Voir le film",
          captionLeft: "Skill Bridge · Film d'introduction",
          captionRight: "Cliquer pour activer le son",
          closeLabel: "Fermer la vidéo",
        }
      : locale === "ar"
        ? {
            eyebrow: "01 · عن منصة Skill Bridge",
            headline: "من التعلّم إلى فرص عمل حقيقية.",
            body: "خرائط طريق فيديو مجانية، ملف مهني منظم، ومطابقة ذكية وواضحة مع فرص عمل وتربّص حقيقية في تونس وعن بُعد.",
            cta: "تعرّف على قصتنا",
            watchLabel: "شاهد الفيلم",
            captionLeft: "Skill Bridge · فيديو تعريفي",
            captionRight: "اضغط لتشغيل الصوت",
            closeLabel: "إغلاق الفيديو",
          }
        : {
            eyebrow: "01 · About Skill Bridge",
            headline: "From learning to hired.",
            body: "Free video roadmaps, a structured career profile, and transparent AI matching to real jobs, internships, and PFE roles across Tunisia and remote teams.",
            cta: "Explore Our Story",
            watchLabel: "Watch Film",
            captionLeft: "Skill Bridge · Introduction Film",
            captionRight: "Click for sound",
            closeLabel: "Close video",
          };

  return (
    <>
      <section
        ref={sectionRef}
        id="about-us"
        className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#F8F7F4] py-24 text-[#111315]"
      >
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-12 px-5 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-14">
          {/* Left: Clean Editorial Copy */}
          <div
            className={cn(
              "space-y-7 transition-all duration-700 ease-out lg:col-span-5",
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            )}
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F766E]">
              {copy.eyebrow}
            </p>

            <h2 className="font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[0.92] tracking-[-0.03em] text-[#111315] sm:text-6xl lg:text-[4.25rem]">
              {copy.headline}
            </h2>

            <p className="max-w-md text-base leading-relaxed text-[#111315]/70 sm:text-lg">
              {copy.body}
            </p>

            <div className="pt-2">
              <Link
                href="/about"
                className="group inline-flex min-h-12 items-center gap-2.5 bg-[#111315] px-7 text-xs font-bold uppercase tracking-[0.12em] text-[#F8F7F4] transition-colors hover:bg-[#0F766E]"
              >
                <span>{copy.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {/* Right: Borderless Ambient Cinema Preview + Floating Emerald Play */}
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={copy.watchLabel}
              className={cn(
                "group relative block w-full cursor-pointer overflow-hidden bg-[#111315] text-start shadow-[0_32px_70px_-32px_rgba(17,19,21,0.45)] transition-all duration-1000 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8F7F4]",
                isVisible
                  ? "scale-100 opacity-100"
                  : "scale-[1.04] opacity-0"
              )}
            >
              <video
                src={videoSrc}
                poster={posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="aspect-video w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />

              {/* Subtle cinematic vignette */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111315]/55 via-[#111315]/10 to-transparent transition-opacity duration-500 group-hover:opacity-80" />

              {/* Centered Floating Emerald Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="relative inline-flex items-center gap-3 rounded-full bg-[#0F766E] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F8F7F4] shadow-[0_18px_40px_-10px_rgba(15,118,110,0.65)] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#14B8A6]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full bg-[#0F766E]/50 opacity-0 transition-opacity duration-300 group-hover:animate-ping group-hover:opacity-40"
                  />
                  <Play className="relative h-4 w-4 fill-current" />
                  <span className="relative">{copy.watchLabel}</span>
                </span>
              </div>

              {/* Subtle bottom audio cue */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 py-4 text-[11px] font-medium uppercase tracking-[0.12em] text-[#F8F7F4]/85">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-[#14B8A6]" />
                  <span>{copy.captionRight}</span>
                </span>
                <span className="hidden font-mono text-[#F8F7F4]/70 sm:inline">
                  HD · Audio
                </span>
              </div>
            </button>

            <div className="mt-3.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[#111315]/45">
              <span>{copy.captionLeft}</span>
              <span>Tunisia & Remote</span>
            </div>
          </div>
        </div>
      </section>

      {/* Theater Lightbox Modal (Full Video With Sound & Controls) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.watchLabel}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/95 p-4 backdrop-blur-sm sm:p-8"
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={copy.closeLabel}
            className="absolute right-5 top-5 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#111315]/80 text-[#F8F7F4] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E]"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl overflow-hidden bg-black shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]"
          >
            <video
              ref={modalVideoRef}
              src={videoSrc}
              controls
              playsInline
              autoPlay
              className="aspect-video w-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
