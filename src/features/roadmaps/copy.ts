import { getTranslations } from "next-intl/server";
import type { RoadmapSidebarCopy } from "@/components/layout/RoadmapSidebarShell";
import type { DetailCopy } from "./components/RoadmapDetailView";
import type { DirectoryCopy } from "./components/RoadmapsDirectoryView";

export async function getRoadmapShellCopy(): Promise<RoadmapSidebarCopy> {
  const tBrand = await getTranslations("brand");
  const tNav = await getTranslations("nav");

  return {
    brandName: tBrand("name"),
    home: tNav("roadmapShell.home"),
    roadmaps: tNav("roadmapShell.roadmaps"),
    aiTutor: tNav("roadmapShell.aiTutor"),
    courses: tNav("roadmapShell.courses"),
    internships: tNav("roadmapShell.internships"),
    portfolio: tNav("roadmapShell.portfolio"),
    promoTitle: tNav("roadmapShell.promoTitle"),
    promoDesc: tNav("roadmapShell.promoDesc"),
    promoCta: tNav("roadmapShell.promoCta"),
    login: tNav("login"),
    switchLanguage: tNav("switchLanguage"),
  };
}

export async function getDirectoryCopy(): Promise<DirectoryCopy> {
  const tUi = await getTranslations("landing.roadmapUi");

  return {
    title: tUi("title"),
    subtitle: tUi("subtitle"),
    searchPlaceholder: tUi("searchPlaceholder"),
    catAll: tUi("catAll"),
    catBeginners: tUi("catBeginners"),
    catWeb: tUi("catWeb"),
    catBackend: tUi("catBackend"),
    catData: tUi("catData"),
    catSecurity: tUi("catSecurity"),
    catSkills: tUi("catSkills"),
    groupFeatured: tUi("groupFeatured"),
    groupRoles: tUi("groupRoles"),
    groupSkills: tUi("groupSkills"),
    aiBannerPrefix: tUi("aiBannerPrefix"),
    aiBannerCta: tUi("aiBannerCta"),
    emptySearch: tUi("emptySearch"),
    salaryUnit: tUi("salaryUnit"),
  };
}

export async function getDetailCopy(): Promise<DetailCopy> {
  const tUi = await getTranslations("landing.roadmapUi");

  return {
    viewerBack: tUi("viewerBack"),
    viewerDownload: tUi("viewerDownload"),
    viewerTabMap: tUi("viewerTabMap"),
    viewerTabAi: tUi("viewerTabAi"),
    personalize: tUi("personalize"),
    stage1: tUi("stage1"),
    stage2: tUi("stage2"),
    stage3: tUi("stage3"),
    stage4: tUi("stage4"),
    courseBoxTitle: tUi("courseBoxTitle"),
    courseBoxBtn: tUi("courseBoxBtn"),
    relatedBackups: tUi("relatedBackups"),
    legendFreeVideo: tUi("legendFreeVideo"),
    legendAiCheck: tUi("legendAiCheck"),
    legendMentor: tUi("legendMentor"),
    clickNodeHint: tUi("clickNodeHint"),
    drawerVideoHeading: tUi("drawerVideoHeading"),
    drawerWhyHeading: tUi("drawerWhyHeading"),
    drawerMarkDone: tUi("drawerMarkDone"),
    drawerMarkedDone: tUi("drawerMarkedDone"),
    drawerStartQuest: tUi("drawerStartQuest"),
    aiFloatingPrompt: tUi("aiFloatingPrompt"),
    unlockedBadge: tUi("unlockedBadge"),
  };
}
