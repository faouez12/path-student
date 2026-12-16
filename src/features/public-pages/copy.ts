import { getTranslations } from "next-intl/server";

export type FieldsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  allFilter: string;
  activeBadge: string;
  soonBadge: string;
  jobsCountTemplate: string;
  salaryUnit: string;
  demandLabel: string;
  workModes: Record<"onsite" | "hybrid" | "remote", string>;
  difficulties: Record<"beginner" | "intermediate" | "advanced", string>;
  exploreRoadmap: string;
  tryFieldDemo: string;
  noJobsInField: string;
};

export type PricingCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  paymentsBanner: string;
  recommendedBadge: string;
  freeName: string;
  freePrice: string;
  freePeriod: string;
  freeFeatures: string[];
  freeCta: string;
  annualName: string;
  annualPrice: string;
  annualPeriod: string;
  annualFeatures: string[];
  annualCta: string;
  multiName: string;
  multiPrice: string;
  multiPeriod: string;
  multiFeatures: string[];
  multiCta: string;
  microTitle: string;
  microSubtitle: string;
  pfeTitle: string;
  pfePrice: string;
  pfeMeta: string;
  mockTitle: string;
  mockPrice: string;
  mockMeta: string;
  b2bTitle: string;
  b2bPrice: string;
  b2bMeta: string;
  b2bCta: string;
};

export type PartnersCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  aiTitle: string;
  aiDesc: string;
  mentorTitle: string;
  mentorDesc: string;
  companyTrackTitle: string;
  companyTrackPoints: string[];
  mentorTrackTitle: string;
  mentorTrackPoints: string[];
  directoryTitle: string;
  verifiedBadge: string;
  offersCountTemplate: string;
  emptyCompanies: string;
  ctaPrimary: string;
  ctaSecondary: string;
};

export async function getFieldsCopy(): Promise<FieldsCopy> {
  const t = await getTranslations("publicPages.fields");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    allFilter: t("allFilter"),
    activeBadge: t("activeBadge"),
    soonBadge: t("soonBadge"),
    jobsCountTemplate: t.raw("jobsCount") as string,
    salaryUnit: t("salaryUnit"),
    demandLabel: t("demandLabel"),
    workModes: {
      onsite: t("workModes.onsite"),
      hybrid: t("workModes.hybrid"),
      remote: t("workModes.remote"),
    },
    difficulties: {
      beginner: t("difficulties.beginner"),
      intermediate: t("difficulties.intermediate"),
      advanced: t("difficulties.advanced"),
    },
    exploreRoadmap: t("exploreRoadmap"),
    tryFieldDemo: t("tryFieldDemo"),
    noJobsInField: t("noJobsInField"),
  };
}

export async function getPricingCopy(): Promise<PricingCopy> {
  const t = await getTranslations("publicPages.pricing");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    paymentsBanner: t("paymentsBanner"),
    recommendedBadge: t("recommendedBadge"),
    freeName: t("freeName"),
    freePrice: t("freePrice"),
    freePeriod: t("freePeriod"),
    freeFeatures: t.raw("freeFeatures") as string[],
    freeCta: t("freeCta"),
    annualName: t("annualName"),
    annualPrice: t("annualPrice"),
    annualPeriod: t("annualPeriod"),
    annualFeatures: t.raw("annualFeatures") as string[],
    annualCta: t("annualCta"),
    multiName: t("multiName"),
    multiPrice: t("multiPrice"),
    multiPeriod: t("multiPeriod"),
    multiFeatures: t.raw("multiFeatures") as string[],
    multiCta: t("multiCta"),
    microTitle: t("microTitle"),
    microSubtitle: t("microSubtitle"),
    pfeTitle: t("pfeTitle"),
    pfePrice: t("pfePrice"),
    pfeMeta: t("pfeMeta"),
    mockTitle: t("mockTitle"),
    mockPrice: t("mockPrice"),
    mockMeta: t("mockMeta"),
    b2bTitle: t("b2bTitle"),
    b2bPrice: t("b2bPrice"),
    b2bMeta: t("b2bMeta"),
    b2bCta: t("b2bCta"),
  };
}

export async function getPartnersCopy(): Promise<PartnersCopy> {
  const t = await getTranslations("publicPages.partners");
  return {
    eyebrow: t("eyebrow"),
    title: t("title"),
    subtitle: t("subtitle"),
    aiTitle: t("aiTitle"),
    aiDesc: t("aiDesc"),
    mentorTitle: t("mentorTitle"),
    mentorDesc: t("mentorDesc"),
    companyTrackTitle: t("companyTrackTitle"),
    companyTrackPoints: t.raw("companyTrackPoints") as string[],
    mentorTrackTitle: t("mentorTrackTitle"),
    mentorTrackPoints: t.raw("mentorTrackPoints") as string[],
    directoryTitle: t("directoryTitle"),
    verifiedBadge: t("verifiedBadge"),
    offersCountTemplate: t.raw("offersCount") as string,
    emptyCompanies: t("emptyCompanies"),
    ctaPrimary: t("ctaPrimary"),
    ctaSecondary: t("ctaSecondary"),
  };
}
