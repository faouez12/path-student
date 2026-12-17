import { getTranslations } from "next-intl/server";
import { SkordNavbar, type SkordNavbarCopy } from "@/components/layout/SkordNavbar";

/**
 * Active public header rendering the Skord smoked glass navigation
 * (RoxNavbar remains saved cleanly in src/components/layout/RoxNavbar.tsx).
 */
export async function PublicHeader() {
  const tNav = await getTranslations("nav");

  const copy: SkordNavbarCopy = {
    menuLabel: tNav("skord.menu"),
    closeLabel: tNav("skord.close"),
    contact: tNav("skord.contact"),
    groupTracks: tNav("skord.groupTracks"),
    switchLanguage: tNav("switchLanguage"),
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

  return <SkordNavbar copy={copy} />;
}
