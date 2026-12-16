import { getTranslations } from "next-intl/server";
import { SkordNavbar, type SkordNavbarCopy } from "@/components/layout/SkordNavbar";

/**
 * Active public header rendering the Skord-inspired smoked glass navigation
 * (RoxNavbar remains saved cleanly in src/components/layout/RoxNavbar.tsx).
 */
export async function PublicHeader() {
  const tNav = await getTranslations("nav");

  const copy: SkordNavbarCopy = {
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

  return <SkordNavbar copy={copy} />;
}
