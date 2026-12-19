import type { ItJobCardItem } from "../data";
import { getLiveHomeOpportunities } from "../live-jobs";
import { getSkordHomeData } from "../skord-copy";
import { SkordHomeView } from "./SkordHomeView";

type LandingViewProps = {
  locale: "fr" | "ar" | "en";
  itJobs: ItJobCardItem[];
};

/**
 * Renders the 5-section editorial Skørd Home Page wired to real live collected opportunities from Postgres.
 */
export async function LandingView({ locale }: LandingViewProps) {
  const [{ navbarCopy }, { totalLiveJobs, jobs: liveJobs }] = await Promise.all([
    getSkordHomeData(),
    getLiveHomeOpportunities(6),
  ]);

  return (
    <SkordHomeView
      locale={locale}
      navbarCopy={navbarCopy}
      liveJobs={liveJobs}
      totalLiveJobs={totalLiveJobs}
    />
  );
}
