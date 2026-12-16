"use client";

import { useTranslations } from "next-intl";
import { type ReactNode } from "react";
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
 * Unified Skørd public shell: floating smoked-glass top navbar (no left sidebar)
 * over Warm Bone Cream (#F6F2E5) editorial canvas.
 */
export function RoadmapSidebarShell({
  copy,
  children,
}: {
  copy: RoadmapSidebarCopy;
  children: ReactNode;
}) {
  const tNav = useTranslations("nav");

  const skordCopy: SkordNavbarCopy = {
    menuLabel: tNav("skord.menu"),
    closeLabel: tNav("skord.close"),
    contact: tNav("skord.contact"),
    groupPortals: tNav("skord.groupPortals"),
    groupTracks: tNav("skord.groupTracks"),
    switchLanguage: copy.switchLanguage,
    links: {
      fields: tNav("skord.links.fields"),
      demo: tNav("skord.links.demo"),
      pricing: tNav("skord.links.pricing"),
      partners: tNav("skord.links.partners"),
      login: tNav("skord.links.login"),
    },
    portals: {
      student: tNav("skord.portals.student"),
      company: tNav("skord.portals.company"),
      mentor: tNav("skord.portals.mentor"),
    },
    tracks: {
      it: tNav("skord.tracks.it"),
      management: tNav("skord.tracks.management"),
      economics: tNav("skord.tracks.economics"),
    },
  };

  return (
    <div className="min-h-screen bg-[#F6F2E5] text-[#141210]">
      <SkordNavbar copy={skordCopy} />
      <main className="mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-16 pt-24 sm:px-8 lg:px-12">
        {children}
      </main>
    </div>
  );
}
