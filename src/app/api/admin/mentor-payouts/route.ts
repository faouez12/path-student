import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { mentorPayoutLedger, users } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const settlePayoutSchema = z.object({
  payoutId: z.string().uuid(),
  status: z.enum(["pending", "paid"]),
});

/**
 * Lists mentor verification payouts for Admin settlement.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();

    const rows = await db
      .select({
        id: mentorPayoutLedger.id,
        mentorUserId: mentorPayoutLedger.mentorUserId,
        mentorName: users.name,
        mentorEmail: users.email,
        reviewId: mentorPayoutLedger.reviewId,
        amountMillimes: mentorPayoutLedger.amountMillimes,
        currency: mentorPayoutLedger.currency,
        status: mentorPayoutLedger.status,
        paidAt: mentorPayoutLedger.paidAt,
        createdAt: mentorPayoutLedger.createdAt,
      })
      .from(mentorPayoutLedger)
      .innerJoin(users, eq(mentorPayoutLedger.mentorUserId, users.id))
      .orderBy(desc(mentorPayoutLedger.createdAt));

    return NextResponse.json({ payouts: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Marks a mentor payout entry as paid or pending.
 */
export async function PATCH(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = settlePayoutSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(mentorPayoutLedger)
      .set({
        status: body.status,
        paidAt: body.status === "paid" ? new Date() : null,
      })
      .where(eq(mentorPayoutLedger.id, body.payoutId))
      .returning();

    if (!updated) {
      throw new AppError(404, "PAYOUT_NOT_FOUND", "Mentor payout entry not found");
    }

    return NextResponse.json({ payout: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
