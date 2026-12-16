import type { ItJobCardItem } from "../data";
import { getSkordHomeData } from "../skord-copy";
import { SkordHomeView } from "./SkordHomeView";

type LandingViewProps = {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
};

/**
 * Renders the Skørd-faithful editorial homepage with embedded interactive Roadmap + freeCodeCamp Video Studio.
 */
export async function LandingView({ locale, itJobs }: LandingViewProps) {
  const { navbarCopy, homeCopy } = await getSkordHomeData();

  return (
    <SkordHomeView
      locale={locale}
      navbarCopy={navbarCopy}
      copy={homeCopy}
      itJobs={itJobs}
    />
  );
}
