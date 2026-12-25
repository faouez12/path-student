"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

gsap.registerPlugin(ScrollTrigger);

interface AboutCinemaSectionProps {
  locale: "fr" | "ar" | "en";
  videoSrc?: string;
  posterSrc?: string;
}

export function AboutCinemaSection({
  locale,
  videoSrc = "/videos/about.mp4",
  posterSrc = "/images/skord-hero.webp",
}: AboutCinemaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);

  // Only fetch the 1.8MB preview video once #about-us approaches the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subtle GSAP parallax on the sunlit library backdrop + crisp masked headline reveal
  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    if (!section || !bg) return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mql.matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".sb-about-line", {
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

      gsap.fromTo(
        bg,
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
    }, section);

    return () => ctx.revert();
  }, []);

  // Lock body scroll and support Escape inside the film modal
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const video = modalVideoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play().catch(() => { });
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const copy =
    locale === "fr"
      ? {
        headlineA: "Nous avons bâti ceci",
        headlineB: "pour effacer la distance.",
        body: "Un seul endroit où les étudiants trouvent emploi, PFE, stage et formation — et rencontrent entreprises, enseignants et mentors sans barrière.",
        cta: "Lire notre histoire",
        playLabel: "Voir le film",
        captionLeft: "Skill Bridge — Tunisie & Remote",
        captionRight: "Emploi · PFE · Stage · Roadmaps",
        closeLabel: "Fermer la vidéo",
      }
      : locale === "ar"
        ? {
          headlineA: "بنينا هذه المنصة",
          headlineB: "كي لا تحدّد المسافة مستقبلك.",
          body: "مكان واحد يجمع للطالب فرص العمل و PFE والتربّص والتكوين — ويربطه بالشركات والأساتذة والمرشدين أينما كان.",
          cta: "اقرأ قصتنا",
          playLabel: "شاهد الفيلم",
          captionLeft: "Skill Bridge — تونس وعن بُعد",
          captionRight: "عمل · PFE · تربّص · مسارات",
          closeLabel: "إغلاق الفيديو",
        }
        : {
          headlineA: "We built this so distance",
          headlineB: "stops deciding who gets hired.",
          body: "One calm place connecting students to real jobs, PFE projects, internships, and roadmaps — and the rooms where people actually meet.",
          cta: "Read our story",
          playLabel: "Play film",
          captionLeft: "Skill Bridge — Tunisia & Remote",
          captionRight: "Jobs · PFE · Internships · Roadmaps",
          closeLabel: "Close video",
        };

  return (
    <>
      <section
        ref={sectionRef}
        id="about-us"
        className="relative w-full overflow-hidden bg-[#F8F7F4] py-24 text-[#111315] sm:py-32"
      >
        {/* Matching sunlit library backdrop from /about with subtle depth-of-field blur & parallax */}
        <div
          ref={bgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{ filter: "blur(3px) saturate(0.85)" }}
        >
          <Image
            src="/images/about-bg/01-library.webp"
            alt=""
            fill
            loading="lazy"
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,247,244,0.82)_0%,rgba(244,242,237,0.72)_50%,rgba(248,247,244,0.84)_100%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="grid gap-12 border-t border-[#111315]/15 pt-10 lg:grid-cols-12 lg:items-end">
            {/* Left: Quiet editorial statement + link straight to /about */}
            <div className="space-y-6 lg:col-span-7">
              <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5.4vw,4.8rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em] text-[#111315]">
                <span className="block overflow-hidden">
                  <span className="sb-about-line block">{copy.headlineA}</span>
                </span>
                <span className="block overflow-hidden text-[#0F766E]">
                  <span className="sb-about-line block">{copy.headlineB}</span>
                </span>
              </h2>

              <p className="max-w-lg text-sm leading-relaxed text-[#111315]/78 sm:text-base">
                {copy.body}
              </p>

              <div className="pt-2">
                <div className="relative inline-flex items-center justify-center">
                  {/* Soft breathing emerald outer ring inviting a click */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1.5 animate-pulse border-2 border-[#0F766E]/55"
                  />
                  <Link
                    href="/about"
                    className="group relative inline-flex min-h-12 items-center gap-2.5 overflow-hidden bg-[#111315] px-7 text-xs font-bold uppercase tracking-[0.16em] text-[#F8F7F4] shadow-[0_16px_34px_-10px_rgba(17,19,21,0.5)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#0F766E] active:scale-95"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-[-20deg] bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-[420%]"
                    />
                    <span className="relative">{copy.cta}</span>
                    <ArrowUpRight className="relative h-4 w-4 text-[#5eead4] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F8F7F4] rtl:group-hover:-translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Compact, restrained small video preview */}
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="group block w-full max-w-md cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F8F7F4]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#111315]">
                  <video
                    src={shouldLoadVideo ? videoSrc : undefined}
                    poster={posterSrc}
                    autoPlay={shouldLoadVideo}
                    muted
                    loop
                    playsInline
                    preload={shouldLoadVideo ? "metadata" : "none"}
                    aria-hidden="true"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[#111315]/20 transition-opacity duration-300 group-hover:bg-[#111315]/10" />
                </div>

                <div className="mt-3 flex items-center justify-between border-b border-[#111315]/15 pb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#111315]/80 transition-colors group-hover:border-[#0F766E] group-hover:text-[#0F766E]">
                  <span className="inline-flex items-center gap-2">
                    <Play className="h-3 w-3 fill-current" />
                    <span>{copy.playLabel}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#111315]/70">
                    HD · Sound
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Hairline Caption */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-2 border-b border-[#111315]/15 pb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#111315]/70">
            <span>{copy.captionLeft}</span>
            <span>{copy.captionRight}</span>
          </div>
        </div>
      </section>

      {/* Clean Theater Lightbox Modal */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.playLabel}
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
            className="w-full max-w-5xl overflow-hidden bg-black"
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
