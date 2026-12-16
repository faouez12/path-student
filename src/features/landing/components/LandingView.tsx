import type { ItJobCardItem } from "../data";
import { getSkordHomeData } from "../skord-copy";
import { SkordHomeView } from "./SkordHomeView";

type LandingViewProps = {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
};

/**
 * Renders the Skørd-faithful editorial homepage with full Career Path UX & GSAP scroll choreography.
 */
export async function LandingView({ itJobs }: LandingViewProps) {
  const { navbarCopy, homeCopy } = await getSkordHomeData();

  return (
    <SkordHomeView
      navbarCopy={navbarCopy}
      copy={homeCopy}
      itJobs={itJobs}
    />
  );
}
