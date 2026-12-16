import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError, handleApiError } from "@/server/http/errors";
import { processPaymentWebhook } from "@/server/services/payments";

const webhookSchema = z.object({
  externalRef: z.string().trim().min(1),
  status: z.enum(["completed", "failed"]),
});

/**
 * Handles idempotent payment completion webhooks from Konnect, Flouci, or ClickToPay.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ provider: string }> }
) {
  try {
    const { provider } = await context.params;
    if (
      provider !== "konnect" &&
      provider !== "flouci" &&
      provider !== "clicktopay"
    ) {
      throw new AppError(
        400,
        "UNSUPPORTED_PROVIDER",
        `Unknown payment provider '${provider}'`
      );
    }

    const body = webhookSchema.parse(await request.json());
    const result = await processPaymentWebhook({
      provider,
      externalRef: body.externalRef,
      status: body.status,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
