import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { handleApiError, PaymentRequiredError } from "@/server/http/errors";
import { parseLocale } from "@/server/i18n/locale";
import { getStudentEntitlements } from "@/server/services/entitlements";
import { getMultiYearHistory } from "@/server/services/history";

/**
 * Returns year-over-year skill progression snapshots (Multi-Year plan feature).
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );

    const entitlements = await getStudentEntitlements(user.id);
    if (!entitlements.multiYearHistory) {
      throw new PaymentRequiredError(
        "Year-over-year academic history requires the Multi-Year plan.",
        {
          requiredFeature: "multiYearHistory",
          currentPlan: entitlements.planTier,
        }
      );
    }

    const years = await getMultiYearHistory(user.id, locale);
    return NextResponse.json({ locale, years });
  } catch (error) {
    return handleApiError(error);
  }
}
