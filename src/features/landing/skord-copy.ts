import { getTranslations } from "next-intl/server";
import type { SkordNavbarCopy } from "@/components/layout/SkordNavbar";

export type SkordHomeCopy = {
  heroTag1: string;
  heroTag2: string;
  heroTag3: string;
  heroTitle: string;
  heroBody: string;
  heroCta: string;
  heroAltCta: string;
  statementEyebrow: string;
  statementHeadline: string;
  statementCta: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  stat4Value: string;
  stat4Label: string;
  manifesto: string;
  tracksEyebrow: string;
  tracksTitle: string;
  trackItTitle: string;
  trackItSub: string;
  trackItDesc: string;
  trackBizTitle: string;
  trackBizSub: string;
  trackBizDesc: string;
  tracksCta: string;
  rolesClientLabel: string;
  rolesTypeLabel: string;
  rolesSalaryLabel: string;
  rolesDemandLabel: string;
  trustLabel1: string;
  trustLabel2: string;
  trustQuote: string;
  trustCta: string;
  plansEyebrow: string;
  plansTitle: string;
  plan1Title: string;
  plan1Meta: string;
  plan1Desc: string;
  plan2Title: string;
  plan2Meta: string;
  plan2Desc: string;
  plansCta: string;
  closingLeft: string;
  closingCta: string;
  closingRight: string;
  closingDesc: string;
};

export async function getSkordHomeData(): Promise<{
  navbarCopy: SkordNavbarCopy;
  homeCopy: SkordHomeCopy;
}> {
  const [tNav, tHome] = await Promise.all([
    getTranslations("nav"),
    getTranslations("skordHome"),
  ]);

  const navbarCopy: SkordNavbarCopy = {
    menuLabel: tNav("skord.menu"),
    closeLabel: tNav("skord.close"),
    contact: tNav("skord.contact"),
    groupPortals: tNav("skord.groupPortals"),
    groupTracks: tNav("skord.groupTracks"),
    switchLanguage: tNav("switchLanguage"),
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

  const homeCopy: SkordHomeCopy = {
    heroTag1: tHome("heroTag1"),
    heroTag2: tHome("heroTag2"),
    heroTag3: tHome("heroTag3"),
    heroTitle: tHome("heroTitle"),
    heroBody: tHome("heroBody"),
    heroCta: tHome("heroCta"),
    heroAltCta: tHome("heroAltCta"),
    statementEyebrow: tHome("statementEyebrow"),
    statementHeadline: tHome("statementHeadline"),
    statementCta: tHome("statementCta"),
    stat1Value: tHome("stat1Value"),
    stat1Label: tHome("stat1Label"),
    stat2Value: tHome("stat2Value"),
    stat2Label: tHome("stat2Label"),
    stat3Value: tHome("stat3Value"),
    stat3Label: tHome("stat3Label"),
    stat4Value: tHome("stat4Value"),
    stat4Label: tHome("stat4Label"),
    manifesto: tHome("manifesto"),
    tracksEyebrow: tHome("tracksEyebrow"),
    tracksTitle: tHome("tracksTitle"),
    trackItTitle: tHome("trackItTitle"),
    trackItSub: tHome("trackItSub"),
    trackItDesc: tHome("trackItDesc"),
    trackBizTitle: tHome("trackBizTitle"),
    trackBizSub: tHome("trackBizSub"),
    trackBizDesc: tHome("trackBizDesc"),
    tracksCta: tHome("tracksCta"),
    rolesClientLabel: tHome("rolesClientLabel"),
    rolesTypeLabel: tHome("rolesTypeLabel"),
    rolesSalaryLabel: tHome("rolesSalaryLabel"),
    rolesDemandLabel: tHome("rolesDemandLabel"),
    trustLabel1: tHome("trustLabel1"),
    trustLabel2: tHome("trustLabel2"),
    trustQuote: tHome("trustQuote"),
    trustCta: tHome("trustCta"),
    plansEyebrow: tHome("plansEyebrow"),
    plansTitle: tHome("plansTitle"),
    plan1Title: tHome("plan1Title"),
    plan1Meta: tHome("plan1Meta"),
    plan1Desc: tHome("plan1Desc"),
    plan2Title: tHome("plan2Title"),
    plan2Meta: tHome("plan2Meta"),
    plan2Desc: tHome("plan2Desc"),
    plansCta: tHome("plansCta"),
    closingLeft: tHome("closingLeft"),
    closingCta: tHome("closingCta"),
    closingRight: tHome("closingRight"),
    closingDesc: tHome("closingDesc"),
  };

  return { navbarCopy, homeCopy };
}
