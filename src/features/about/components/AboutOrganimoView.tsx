"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

gsap.registerPlugin(ScrollTrigger);

const AboutWorldScene = dynamic(
  () => import("./AboutWorldScene").then((m) => m.AboutWorldScene),
  { ssr: false },
);

type SupportedLocale = "en" | "fr" | "ar";

type AboutOrganimoViewProps = {
  locale: SupportedLocale;
};

type BubbleDoor = {
  num: string;
  label: string;
  title: string;
  desc: string;
  href: string;
};

function getCopy(locale: SupportedLocale) {
  if (locale === "fr") {
    return {
      navBack: "Accueil",
      navJobs: "Offres",
      navRooms: "Campus 3D",
      beat1Eyebrow: "01 · SKILL BRIDGE",
      beat1TitleA: "Vous avez étudié des années.",
      beat1TitleB: "Où aller maintenant ?",
      beat1Sub:
        "Des étudiants brillants terminent leurs études prêts à construire — il leur manque juste des portes claires et ouvertes.",
      scrollCue: "Défiler",
      beat2Eyebrow: "02 · LA DISTANCE",
      beat2Words: [
        "Le",
        "talent",
        "est",
        "partout.",
        "La",
        "bonne",
        "salle",
        "ne",
        "l'était",
        "pas.",
      ],
      beat2Sub:
        "Des étudiants dans une ville, des entreprises dans une autre, des enseignants et mentors dispersés loin les uns des autres.",
      beat3Eyebrow: "03 · QUATRE PORTES",
      beat3Title: "Tout votre chemin, réuni.",
      doors: [
        {
          num: "01",
          label: "EMPLOI",
          title: "Offres réelles",
          desc: "Postes juniors vérifiés, actualisés chaque semaine.",
          href: "/internships",
        },
        {
          num: "02",
          label: "PFE",
          title: "Projets concrets",
          desc: "Transformez votre diplôme en vrai tremplin.",
          href: "/internships",
        },
        {
          num: "03",
          label: "STAGE",
          title: "Première équipe",
          desc: "Reliez vos cours à la pratique réelle.",
          href: "/internships",
        },
        {
          num: "04",
          label: "FORMATION",
          title: "Roadmaps gratuites",
          desc: "Avancez étape par étape sans vous perdre.",
          href: "/roadmaps",
        },
      ] satisfies BubbleDoor[],
      beat4Eyebrow: "04 · LA MÊME SALLE",
      beat4Title: "La distance ne décide plus de qui est vu.",
      beat4Sub:
        "Étudiants, entreprises, enseignants et mentors se retrouvent en direct dans nos espaces 3D — depuis n'importe quelle ville.",
      roles: ["Étudiants", "Entreprises", "Enseignants", "Mentors"],
      roomCta: "Explorer le Campus 3D",
      beat5Eyebrow: "05 · À VOUS",
      beat5Title: "Choisissez votre porte.",
      studentTag: "ÉTUDIANTS & DIPLÔMÉS",
      studentTitle: "Trouver ma direction",
      studentDesc:
        "Créez votre profil, explorez emplois, PFE et stages, et avancez avec une roadmap claire.",
      studentCta: "Commencer",
      partnerTag: "ENTREPRISES & ENSEIGNANTS",
      partnerTitle: "Rencontrer les talents",
      partnerDesc:
        "Publiez vos PFE, stages et offres, et échangez en direct avec des étudiants prêts.",
      partnerCta: "Devenir partenaire",
      footerNote: "Skill Bridge — Relier l'étude à la carrière réelle.",
      creditLabel: "Modèle 3D : « Focused Student » par restore50 (CC-BY-4.0)",
      loadingLabel: "Préparation de la scène",
    };
  }

  if (locale === "ar") {
    return {
      navBack: "الرئيسية",
      navJobs: "الفرص",
      navRooms: "الحرم 3D",
      beat1Eyebrow: "01 · SKILL BRIDGE",
      beat1TitleA: "درست لسنوات طويلة.",
      beat1TitleB: "إلى أين بعد ذلك؟",
      beat1Sub:
        "ينهي طلبة موهوبون دراستهم وهم مستعدون للبناء — فقط تنقصهم أبواب واضحة وقريبة.",
      scrollCue: "مرّر للأسفل",
      beat2Eyebrow: "02 · المسافة",
      beat2Words: [
        "الموهبة",
        "في",
        "كل",
        "مكان.",
        "لكن",
        "القاعة",
        "المناسبة",
        "لم",
        "تكن",
        "قريبة.",
      ],
      beat2Sub:
        "طلبة في مدينة، شركات في أخرى، وأساتذة ومرشدون متفرقون بين روابط ورسائل متباعدة.",
      beat3Eyebrow: "03 · أربعة أبواب",
      beat3Title: "كل خطواتك في مكان واحد.",
      doors: [
        {
          num: "01",
          label: "عمل",
          title: "وظائف حقيقية",
          desc: "فرص مباشرة تتجدد أسبوعياً.",
          href: "/internships",
        },
        {
          num: "02",
          label: "PFE",
          title: "مشاريع تخرج واقعية",
          desc: "حوّل تخرجك إلى انطلاقة فعلية.",
          href: "/internships",
        },
        {
          num: "03",
          label: "تربّص",
          title: "أول فريق عمل",
          desc: "اربط دراستك بما تحتاجه الفرق.",
          href: "/internships",
        },
        {
          num: "04",
          label: "تكوين",
          title: "مسارات مجانية",
          desc: "تعلّم خطوة بخطوة بوضوح.",
          href: "/roadmaps",
        },
      ] satisfies BubbleDoor[],
      beat4Eyebrow: "04 · نفس القاعة",
      beat4Title: "لم تعد المسافة تقرّر من يُسمع صوته.",
      beat4Sub:
        "يلتقي الطلبة والشركات والأساتذة والمرشدون مباشرة داخل فضاءاتنا ثلاثية الأبعاد من أي مدينة.",
      roles: ["الطلبة", "الشركات", "الأساتذة", "المرشدون"],
      roomCta: "ادخل الحرم 3D",
      beat5Eyebrow: "05 · دورك الآن",
      beat5Title: "اختر بابك.",
      studentTag: "الطلبة والخريجون",
      studentTitle: "حدّد وجهتك",
      studentDesc:
        "أنشئ ملفك، استكشف الوظائف و PFE والتربّصات، وتابع مسار تعلّمك بوضوح.",
      studentCta: "ابدأ الآن",
      partnerTag: "الشركات والأساتذة",
      partnerTitle: "التقِ بالمواهب",
      partnerDesc:
        "انشر فرص العمل والتربّص ومشاريع التخرج وتواصل مباشرة مع الطلبة.",
      partnerCta: "كن شريكاً",
      footerNote: "Skill Bridge — جسر واضح بين الدراسة والعمل الحقيقي.",
      creditLabel: "مجسم 3D: \"Focused Student\" بواسطة restore50 (CC-BY-4.0)",
      loadingLabel: "جاري تحضير المشهد",
    };
  }

  return {
    navBack: "Home",
    navJobs: "Jobs",
    navRooms: "3D Campus",
    beat1Eyebrow: "01 · SKILL BRIDGE",
    beat1TitleA: "You studied for years.",
    beat1TitleB: "Where do you go from here?",
    beat1Sub:
      "Capable students finish class ready to build — they just deserve clear, open doors right in front of them.",
    scrollCue: "Scroll",
    beat2Eyebrow: "02 · THE DISTANCE",
    beat2Words: [
      "Talent",
      "is",
      "everywhere.",
      "The",
      "right",
      "room",
      "never",
      "was.",
    ],
    beat2Sub:
      "Students in one city, companies in another, teachers and mentors scattered across links and unanswered emails.",
    beat3Eyebrow: "03 · FOUR DOORS",
    beat3Title: "Every real step, together.",
    doors: [
      {
        num: "01",
        label: "JOB",
        title: "Real live roles",
        desc: "Verified openings refreshed weekly with direct links.",
        href: "/internships",
      },
      {
        num: "02",
        label: "PFE",
        title: "Meaningful theses",
        desc: "Turn your final project into real career momentum.",
        href: "/internships",
      },
      {
        num: "03",
        label: "INTERNSHIP",
        title: "Your first team",
        desc: "Bridge classroom study to real-world craft.",
        href: "/internships",
      },
      {
        num: "04",
        label: "FORMATION",
        title: "Free roadmaps",
        desc: "Build the right skills one calm step at a time.",
        href: "/roadmaps",
      },
    ] satisfies BubbleDoor[],
    beat4Eyebrow: "04 · THE SAME ROOM",
    beat4Title: "Distance no longer decides who gets seen.",
    beat4Sub:
      "Students, companies, teachers, and mentors meet live inside our shared 3D spaces — from any city, any device.",
    roles: ["Students", "Companies", "Teachers", "Mentors"],
    roomCta: "Explore 3D Campus",
    beat5Eyebrow: "05 · YOUR TURN",
    beat5Title: "Pick your door.",
    studentTag: "STUDENTS & GRADUATES",
    studentTitle: "Find your direction",
    studentDesc:
      "Build your profile once, explore real Job, PFE, and Internship opportunities, and follow a clear roadmap.",
    studentCta: "Get started",
    partnerTag: "COMPANIES & TEACHERS",
    partnerTitle: "Meet emerging talent",
    partnerDesc:
      "Publish PFE subjects, internships, and roles — and meet ready students face-to-face online.",
    partnerCta: "Partner with us",
    footerNote: "Skill Bridge — Connecting study to real careers.",
    creditLabel: '3D model: "Focused Student" by restore50 (CC-BY-4.0)',
    loadingLabel: "Preparing the studio",
  };
}

const BEAT_IDS = ["beat-1", "beat-2", "beat-3", "beat-4", "beat-5"] as const;

export function AboutOrganimoView({ locale }: AboutOrganimoViewProps) {
  const copy = getCopy(locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const bgLayer1Ref = useRef<HTMLDivElement>(null);
  const bgLayer2Ref = useRef<HTMLDivElement>(null);
  const bgLayer3Ref = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const lastScrollY = useRef(0);
  const lastScrollT = useRef(0);
  const [activeBeat, setActiveBeat] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [modelReady, setModelReady] = useState(false);

  const handleLoadProgress = useCallback((pct: number, ready: boolean) => {
    setLoadPct((prev) => Math.max(prev, pct));
    if (ready) {
      setModelReady(true);
    }
  }, []);

  useEffect(() => {
    if (modelReady) return;
    const timer = window.setTimeout(() => setModelReady(true), 8500);
    return () => window.clearTimeout(timer);
  }, [modelReady]);

  useEffect(() => {
    const mobileMql = window.matchMedia("(max-width: 768px), (pointer: coarse)");
    const motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setIsMobile(mobileMql.matches);
      setReducedMotion(motionMql.matches);
    };
    const rafId = window.requestAnimationFrame(sync);

    mobileMql.addEventListener("change", sync);
    motionMql.addEventListener("change", sync);
    return () => {
      window.cancelAnimationFrame(rafId);
      mobileMql.removeEventListener("change", sync);
      motionMql.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(16, now - lastScrollT.current);
      const v = (y - lastScrollY.current) / dt;
      velocityRef.current = v * 1.35;
      lastScrollY.current = y;
      lastScrollT.current = now;
    };

    const decay = window.setInterval(() => {
      velocityRef.current *= 0.85;
    }, 50);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(decay);
    };
  }, []);

  useEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }
          setActiveBeat(Math.min(4, Math.floor(p * 5)));

          // Smooth cross-fade across the 3 real architectural worlds behind the 3D student
          const clamp = (v: number) => Math.max(0, Math.min(1, v));
          const fade1 = 1 - clamp((p - 0.3) / 0.2);
          const fade2In = clamp((p - 0.26) / 0.2);
          const fade2Out = 1 - clamp((p - 0.62) / 0.18);
          const fade2 = Math.min(fade2In, fade2Out);
          const fade3 = clamp((p - 0.58) / 0.2);

          if (bgLayer1Ref.current) {
            bgLayer1Ref.current.style.opacity = String(fade1);
            bgLayer1Ref.current.style.transform = `scale(${1.06 + p * 0.06})`;
          }
          if (bgLayer2Ref.current) {
            bgLayer2Ref.current.style.opacity = String(fade2);
            bgLayer2Ref.current.style.transform = `scale(${1.08 + (p - 0.35) * 0.06})`;
          }
          if (bgLayer3Ref.current) {
            bgLayer3Ref.current.style.opacity = String(fade3);
            bgLayer3Ref.current.style.transform = `scale(${1.06 + (p - 0.65) * 0.05})`;
          }
        },
      });

      if (reducedMotion) return;

      gsap.fromTo(
        ".sb-mask-line",
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.0,
          stagger: 0.1,
          ease: "power4.out",
          delay: 0.12,
        },
      );

      gsap.fromTo(
        ".sb-b1-soft",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.3,
        },
      );

      gsap.fromTo(
        ".sb-distance-word",
        { opacity: 0.14, y: 10 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: ".sb-beat-2",
            start: "top 74%",
            end: "center 38%",
            scrub: 0.55,
          },
        },
      );

      // Gentle floating entrance + subtle vertical parallax for the 4 pathway bubbles
      gsap.fromTo(
        ".sb-bubble-door",
        { y: 30, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.1,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sb-beat-3",
            start: "top 72%",
            toggleActions: "play none none reverse",
          },
        },
      );

      gsap.fromTo(
        ".sb-role-bubble",
        { y: 16, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.07,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sb-beat-4",
            start: "top 74%",
            toggleActions: "play none none reverse",
          },
        },
      );

      gsap.fromTo(
        ".sb-b5-card",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".sb-beat-5",
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToBeat = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const leftDoors = copy.doors.slice(0, 2);
  const rightDoors = copy.doors.slice(2, 4);

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen w-full overflow-x-clip bg-[#F4F2ED] text-[#1B1F23]"
    >
      {/* Sunlit architectural intro loader with Skill Bridge logo & percentage */}
      <div
        aria-hidden={modelReady}
        className={`fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#F4F2ED] transition-all duration-700 ${
          modelReady
            ? "pointer-events-none -translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-105 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/about-bg/01-library.webp')",
            filter: "blur(6px) saturate(0.75)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(248,247,244,0.92)_0%,rgba(232,240,237,0.82)_55%,rgba(244,242,237,0.9)_100%)]"
        />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="relative animate-pulse">
            <Image
              src="/images/skillbridge-logo.png"
              alt="Skill Bridge"
              width={180}
              height={123}
              priority
              className="h-auto w-36 object-contain sm:w-44"
            />
          </div>

          <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-[#0F766E]">
            {copy.loadingLabel}
          </p>

          <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-bold tabular-nums leading-none text-[#1B1F23] sm:text-6xl">
            {loadPct}%
          </p>

          <div className="mt-5 h-[2px] w-56 overflow-hidden rounded-full bg-[#1B1F23]/12">
            <div
              className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
              style={{ width: `${Math.max(4, loadPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Hairline top scroll progress */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[#1B1F23]/8">
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-[#0F766E]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Minimal top floating capsule nav */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 sm:px-10">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#1B1F23]/12 bg-white/75 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#1B1F23] backdrop-blur-md transition hover:border-[#0F766E]/45 hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          <span>{copy.navBack}</span>
        </Link>

        <span className="hidden font-[family-name:var(--font-display)] text-base font-bold uppercase tracking-[0.18em] text-[#1B1F23] sm:inline">
          Skill Bridge
        </span>

        <nav className="flex items-center gap-2">
          <Link
            href="/internships"
            className="inline-flex min-h-10 items-center rounded-full border border-[#1B1F23]/12 bg-white/75 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#1B1F23] backdrop-blur-md transition hover:border-[#0F766E]/45 hover:bg-white"
          >
            {copy.navJobs}
          </Link>
          <Link
            href="/rooms"
            className="inline-flex min-h-10 items-center rounded-full bg-[#0F766E] px-4 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#1B1F23]"
          >
            {copy.navRooms}
          </Link>
        </nav>
      </header>

      {/* Right-edge clickable soft bubble step indicator */}
      <nav
        aria-label="Story steps"
        className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2.5 lg:flex rtl:left-6 rtl:right-auto"
      >
        {BEAT_IDS.map((id, idx) => {
          const active = idx === activeBeat;
          return (
            <button
              key={id}
              type="button"
              onClick={() => scrollToBeat(id)}
              aria-label={`Step 0${idx + 1}`}
              className={`flex cursor-pointer items-center justify-center rounded-full font-mono text-[10px] font-semibold transition-all duration-300 ${
                active
                  ? "h-8 w-8 bg-[#0F766E] text-white shadow-[0_6px_20px_rgba(15,118,110,0.28)]"
                  : "h-2.5 w-2.5 bg-[#1B1F23]/20 hover:scale-125 hover:bg-[#0F766E]/60"
              }`}
            >
              {active ? `0${idx + 1}` : null}
            </button>
          );
        })}
      </nav>

      {/* Option 2: Scroll-cross-fading real architectural worlds behind the transparent 3D student */}
      <div className="pointer-events-none fixed inset-0 z-0 h-[100svh] w-full overflow-hidden bg-[#F4F2ED]">
        <div
          ref={bgLayer1Ref}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: "url('/images/about-bg/01-library.webp')",
            opacity: 1,
            transform: "scale(1.06)",
            filter: "blur(3px) saturate(0.88)",
          }}
        />
        <div
          ref={bgLayer2Ref}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: "url('/images/about-bg/02-atrium.webp')",
            opacity: 0,
            transform: "scale(1.08)",
            filter: "blur(3px) saturate(0.88)",
          }}
        />
        <div
          ref={bgLayer3Ref}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: "url('/images/about-bg/03-studio.webp')",
            opacity: 0,
            transform: "scale(1.06)",
            filter: "blur(3px) saturate(0.9)",
          }}
        />
        {/* Soft warm daylight veil so the 3D student pops sharp in front & text stays crisp */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,247,244,0.68)_0%,rgba(244,242,237,0.52)_50%,rgba(232,240,237,0.62)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(248,247,244,0.08)_0%,rgba(244,242,237,0.55)_100%)]" />
      </div>

      {/* Fixed transparent 3D canvas sitting directly over the studio cyclorama */}
      <div className="pointer-events-none fixed inset-0 z-[1] h-[100svh] w-full">
        <AboutWorldScene
          progressRef={progressRef}
          velocityRef={velocityRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          onLoadProgress={handleLoadProgress}
        />
        <div className="absolute inset-0 bg-[#F4F2ED]/42 md:bg-transparent" />
      </div>

      {/* Scrollable 5-beat narrative — zero boxes blocking the student */}
      <main className="relative z-10">
        {/* BEAT 1 — Opening (left 38%, student clear right) */}
        <section
          id="beat-1"
          className="mx-auto flex min-h-[100svh] w-full max-w-6xl items-center px-6 pb-16 pt-28 sm:px-10"
        >
          <div className="max-w-md space-y-6">
            <span className="sb-b1-soft inline-flex items-center gap-2 rounded-full bg-[#D9EAE6]/80 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E] backdrop-blur-sm">
              {copy.beat1Eyebrow}
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.85rem,6.2vw,5.4rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#1B1F23]">
              <span className="block overflow-hidden">
                <span className="sb-mask-line block">{copy.beat1TitleA}</span>
              </span>
              <span className="block overflow-hidden text-[#0F766E]">
                <span className="sb-mask-line block">{copy.beat1TitleB}</span>
              </span>
            </h1>
            <p className="sb-b1-soft max-w-sm text-base leading-relaxed text-[#1B1F23]/76">
              {copy.beat1Sub}
            </p>
            <div className="sb-b1-soft flex items-center gap-3 pt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1B1F23]/55">
              <span>{copy.scrollCue}</span>
              <span className="h-[1px] w-12 bg-[#0F766E]/45" />
            </div>
          </div>
        </section>

        {/* BEAT 2 — The Distance (poetic right pull-quote, student clear left) */}
        <section
          id="beat-2"
          className="sb-beat-2 mx-auto flex min-h-[108svh] w-full max-w-6xl items-center justify-end px-6 py-24 sm:px-10"
        >
          <div className="max-w-md space-y-5 text-start">
            <span className="inline-flex items-center rounded-full bg-[#D9EAE6]/80 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E] backdrop-blur-sm">
              {copy.beat2Eyebrow}
            </span>
            <h2 className="flex flex-wrap gap-x-3 gap-y-1 font-[family-name:var(--font-display)] text-[clamp(2.45rem,5.2vw,4.5rem)] font-bold leading-[1.0] tracking-[-0.025em] text-[#1B1F23]">
              {copy.beat2Words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="sb-distance-word inline-block">
                  {word}
                </span>
              ))}
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-[#1B1F23]/76">
              {copy.beat2Sub}
            </p>
          </div>
        </section>

        {/* BEAT 3 — Four Doors as Floating Bubbles flanking the centered student */}
        <section
          id="beat-3"
          className="sb-beat-3 mx-auto flex min-h-[115svh] w-full max-w-6xl flex-col justify-center px-6 py-24 sm:px-10"
        >
          <div className="mb-10 flex flex-col items-center text-center">
            <span className="inline-flex items-center rounded-full bg-[#D9EAE6]/90 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E] backdrop-blur-sm">
              {copy.beat3Eyebrow}
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.2rem,4.4vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#1B1F23]">
              {copy.beat3Title}
            </h2>
          </div>

          {/* 2 bubbles left · open center for the 3D student · 2 bubbles right */}
          <div className="grid items-center gap-5 md:grid-cols-[1fr_minmax(180px,240px)_1fr] lg:grid-cols-[1fr_minmax(260px,340px)_1fr]">
            <div className="flex flex-col gap-7">
              {leftDoors.map((door, idx) => (
                <Link
                  key={door.num}
                  href={door.href}
                  className={`sb-bubble-door group relative flex items-center gap-4 overflow-hidden rounded-[999px] border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(232,243,239,0.72)_100%)] px-6 py-5 shadow-[0_22px_50px_rgba(15,118,110,0.12),0_4px_12px_rgba(27,31,35,0.04),inset_0_1px_1px_rgba(255,255,255,1)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[#0F766E]/35 hover:shadow-[0_28px_64px_rgba(15,118,110,0.18),inset_0_1px_2px_rgba(255,255,255,1)] ${
                    idx === 1 ? "md:translate-x-7" : ""
                  }`}
                >
                  <span className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full bg-white/75 blur-md" />
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(145deg,#149085_0%,#0F766E_100%)] font-mono text-xs font-bold text-white ring-4 ring-[#0F766E]/12 shadow-[0_8px_18px_rgba(15,118,110,0.28)] transition-transform duration-300 group-hover:scale-105">
                    {door.num}
                  </span>
                  <div className="relative min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
                        {door.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#1B1F23]/40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
                    </div>
                    <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1B1F23]">
                      {door.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#1B1F23]/72">
                      {door.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Intentional open breathing window for the full-quality 3D student */}
            <div className="hidden md:block" aria-hidden="true" />

            <div className="flex flex-col gap-7">
              {rightDoors.map((door, idx) => (
                <Link
                  key={door.num}
                  href={door.href}
                  className={`sb-bubble-door group relative flex items-center gap-4 overflow-hidden rounded-[999px] border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(232,243,239,0.72)_100%)] px-6 py-5 shadow-[0_22px_50px_rgba(15,118,110,0.12),0_4px_12px_rgba(27,31,35,0.04),inset_0_1px_1px_rgba(255,255,255,1)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[#0F766E]/35 hover:shadow-[0_28px_64px_rgba(15,118,110,0.18),inset_0_1px_2px_rgba(255,255,255,1)] ${
                    idx === 0 ? "md:-translate-x-7" : ""
                  }`}
                >
                  <span className="pointer-events-none absolute -left-6 -top-6 h-20 w-20 rounded-full bg-white/75 blur-md" />
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(145deg,#149085_0%,#0F766E_100%)] font-mono text-xs font-bold text-white ring-4 ring-[#0F766E]/12 shadow-[0_8px_18px_rgba(15,118,110,0.28)] transition-transform duration-300 group-hover:scale-105">
                    {door.num}
                  </span>
                  <div className="relative min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
                        {door.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#1B1F23]/40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0F766E]" />
                    </div>
                    <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1B1F23]">
                      {door.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#1B1F23]/72">
                      {door.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* BEAT 4 — Open left narrative + role bubbles (NO box covering the student!) */}
        <section
          id="beat-4"
          className="sb-beat-4 mx-auto flex min-h-[100svh] w-full max-w-6xl items-center px-6 py-24 sm:px-10"
        >
          <div className="max-w-md space-y-6">
            <span className="inline-flex items-center rounded-full bg-[#D9EAE6]/90 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E] backdrop-blur-sm">
              {copy.beat4Eyebrow}
            </span>
            <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.3rem,5vw,4.3rem)] font-bold leading-[0.98] tracking-[-0.025em] text-[#1B1F23]">
              {copy.beat4Title}
            </h2>
            <p className="max-w-sm text-base leading-relaxed text-[#1B1F23]/76">
              {copy.beat4Sub}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {copy.roles.map((role) => (
                <span
                  key={role}
                  className="sb-role-bubble rounded-full border border-white/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(220,238,233,0.8)_100%)] px-4 py-2 text-xs font-semibold tracking-wide text-[#0F766E] shadow-[0_10px_24px_rgba(15,118,110,0.1),inset_0_1px_1px_rgba(255,255,255,1)] backdrop-blur-md"
                >
                  {role}
                </span>
              ))}
            </div>
            <div className="pt-3">
              <Link
                href="/rooms"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#1B1F23]"
              >
                <span>{copy.roomCta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </section>

        {/* BEAT 5 — Soft rounded closing cards */}
        <section
          id="beat-5"
          className="sb-beat-5 relative z-20 border-t border-[#1B1F23]/8 bg-[#F7F6F2]/95 px-6 pb-10 pt-24 backdrop-blur-sm sm:px-10"
        >
          <div className="mx-auto w-full max-w-6xl space-y-12">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-[#D9EAE6] px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
                {copy.beat5Eyebrow}
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#1B1F23]">
                {copy.beat5Title}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="sb-b5-card flex flex-col justify-between rounded-[28px] bg-[#EAF2F0] p-8 sm:p-10">
                <div>
                  <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#0F766E]">
                    {copy.studentTag}
                  </p>
                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#1B1F23]">
                    {copy.studentTitle}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#1B1F23]/76">
                    {copy.studentDesc}
                  </p>
                </div>
                <Link
                  href="/onboarding"
                  className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#0F766E] px-6 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#1B1F23]"
                >
                  <span>{copy.studentCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>

              <div className="sb-b5-card flex flex-col justify-between rounded-[28px] bg-[#1F2428] p-8 text-[#F7F6F2] sm:p-10">
                <div>
                  <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#8CD3C5]">
                    {copy.partnerTag}
                  </p>
                  <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[#F7F6F2]">
                    {copy.partnerTitle}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F7F6F2]/78">
                    {copy.partnerDesc}
                  </p>
                </div>
                <Link
                  href="/partners"
                  className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#F7F6F2] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#1F2428] transition hover:bg-[#8CD3C5]"
                >
                  <span>{copy.partnerCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1B1F23]/10 pt-8 text-xs text-[#1B1F23]/55">
              <span>{copy.footerNote}</span>
              <a
                href="https://sketchfab.com/3d-models/focused-student-201531e40d3f4155be4adf352aa17382"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#1B1F23]/25 underline-offset-4 transition hover:text-[#0F766E]"
              >
                {copy.creditLabel}
              </a>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
