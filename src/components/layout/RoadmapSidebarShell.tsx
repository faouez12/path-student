"use client";

import { useTranslations } from "next-intl";
import { type ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { AppShell } from "./AppShell";
import { SkordNavbar, type SkordNavbarCopy } from "./SkordNavbar";

export type RoadmapSidebarCopy = {
  brandName: string;
  home: string;
  roadmaps: string;
  aiTutor: string;
  courses: string;
  internships: string;
  portfolio: string;
  promoTitle: string;
  promoDesc: string;
  promoCta: string;
  login: string;
  switchLanguage: string;
};

/**
 * Auth-aware shell for Roadmaps & Tracks:
 * - Signed-in user: keeps the left workspace AppShell sidebar (NO top public navbar).
 * - Logged-out visitor (opened from Home): shows the public SkordNavbar exactly as before.
 */
export function RoadmapSidebarShell({
  copy,
  children,
}: {
  copy: RoadmapSidebarCopy;
  children: ReactNode;
}) {
  const tNav = useTranslations("nav");
  const { data: session } = useSession();

  if (session?.user) {
    return <AppShell>{children}</AppShell>;
  }

  const skordCopy: SkordNavbarCopy = {
    menuLabel: tNav("skord.menu"),
    closeLabel: tNav("skord.close"),
    contact: tNav("skord.contact"),
    groupTracks: tNav("skord.groupTracks"),
    switchLanguage: copy.switchLanguage,
    links: {
      roadmaps: tNav("roadmapShell.roadmaps"),
      fields: tNav("skord.links.fields"),
      pricing: tNav("skord.links.pricing"),
      partners: tNav("skord.links.partners"),
      login: tNav("skord.links.login"),
      signup: tNav("signup"),
    },
    tracks: {
      it: tNav("skord.tracks.it"),
      management: tNav("skord.tracks.management"),
      economics: tNav("skord.tracks.economics"),
    },
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111315]">
      <SkordNavbar copy={skordCopy} />
      <main className="mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-16 pt-24 sm:px-8 lg:px-12">
        {children}
      </main>
    </div>
  );
}
