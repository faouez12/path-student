import { and, eq, gt, isNull, or } from "drizzle-orm";
import { getDb } from "@/server/db";
import { subscriptions } from "@/server/db/schema";
import { ForbiddenError, PaymentRequiredError } from "@/server/http/errors";

export type PlanTier = "free" | "annual" | "multi_year";

export type StudentEntitlements = {
  planTier: PlanTier;
  activePacks: string[];
  maxDreamJobs: number | null; // null = unlimited
  unlimitedRetests: boolean;
  canOneClickApply: boolean;
  priorityMatching: boolean;
  multiYearHistory: boolean;
};

const TIER_RANK: Record<PlanTier, number> = {
  free: 0,
  annual: 1,
  multi_year: 2,
};

/**
 * Computes effective student plan entitlements from active PostgreSQL subscriptions.
 */
export async function getStudentEntitlements(
  userId: string
): Promise<StudentEntitlements> {
  const db = getDb();
  const now = new Date();

  const activeSubs = await db
    .select({
      planTier: subscriptions.planTier,
      packCode: subscriptions.packCode,
    })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.status, "active"),
        or(isNull(subscriptions.endsAt), gt(subscriptions.endsAt, now))
      )
    );

  let highestTier: PlanTier = "free";
  const packSet = new Set<string>();

  for (const sub of activeSubs) {
    if (TIER_RANK[sub.planTier] > TIER_RANK[highestTier]) {
      highestTier = sub.planTier;
    }
    if (sub.packCode) {
      packSet.add(sub.packCode);
    }
  }

  const activePacks = Array.from(packSet);
  const isPaidPlan = highestTier === "annual" || highestTier === "multi_year";

  return {
    planTier: highestTier,
    activePacks,
    maxDreamJobs: isPaidPlan ? null : 1,
    unlimitedRetests: isPaidPlan,
    canOneClickApply: isPaidPlan || packSet.has("pfe_prep"),
    priorityMatching: highestTier === "multi_year" || highestTier === "annual",
    multiYearHistory: highestTier === "multi_year",
  };
}

/**
 * Checks whether a student meets both readiness % and plan rules to apply to an internship.
 * Note: Browsing all internships is always free; direct 1-click apply requires readiness + entitlement.
 */
export function assertInternshipApplyEligible(params: {
  entitlements: StudentEntitlements;
  readinessPct: number;
  minReadinessPct: number;
}): void {
  const { entitlements, readinessPct, minReadinessPct } = params;

  if (readinessPct < minReadinessPct) {
    throw new ForbiddenError(
      `Readiness ${readinessPct}% is below the required ${minReadinessPct}% threshold`,
      "READINESS_TOO_LOW"
    );
  }

  if (!entitlements.canOneClickApply) {
    throw new PaymentRequiredError(
      "Upgrade to Annual, Multi-year, or PFE Prep pack to unlock 1-click applications",
      { requiredFeature: "canOneClickApply", currentPlan: entitlements.planTier }
    );
  }
}
