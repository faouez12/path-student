import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { companyProfiles } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { initiateTndCheckout } from "@/server/services/payments";

const checkoutSchema = z.object({
  productCode: z.enum([
    "annual_plan",
    "multi_year_plan",
    "pfe_prep_pack",
    "mock_interview_pack",
    "sponsored_offer",
  ]),
  provider: z.enum(["konnect", "flouci", "clicktopay"]),
  idempotencyKey: z.string().trim().min(6).max(120).optional(),
});

/**
 * Initiates a TND payment checkout session via Konnect, Flouci, or ClickToPay.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireAuth(request.headers);
    const body = checkoutSchema.parse(await request.json());

    let companyId: string | undefined;
    if (user.role === "company") {
      const db = getDb();
      const [company] = await db
        .select({ id: companyProfiles.id })
        .from(companyProfiles)
        .where(eq(companyProfiles.userId, user.id))
        .limit(1);
      companyId = company?.id;
    }

    const session = await initiateTndCheckout({
      userId: user.id,
      companyId,
      productCode: body.productCode,
      provider: body.provider,
      idempotencyKey: body.idempotencyKey,
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
