import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorPayoutLedger } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

/**
 * Returns the authenticated mentor's review earnings and payout ledger.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["mentor"], request.headers);
    const db = getDb();

    const entries = await db
      .select()
      .from(mentorPayoutLedger)
      .where(eq(mentorPayoutLedger.mentorUserId, user.id))
      .orderBy(desc(mentorPayoutLedger.createdAt));

    let pendingMillimes = 0;
    let paidMillimes = 0;
    for (const entry of entries) {
      if (entry.status === "paid") paidMillimes += entry.amountMillimes;
      else pendingMillimes += entry.amountMillimes;
    }

    return NextResponse.json({
      pendingMillimes,
      paidMillimes,
      currency: "TND",
      totalReviewsCredited: entries.length,
      entries,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
