import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/server/db";
import { paymentTransactions, subscriptions } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { AppError } from "@/server/http/errors";

export type TndProductCode =
  | "annual_plan"
  | "multi_year_plan"
  | "pfe_prep_pack"
  | "mock_interview_pack"
  | "sponsored_offer";

export const TND_CATALOG: Record<
  TndProductCode,
  {
    amountMillimes: number;
    purpose:
      | "annual_plan"
      | "multi_year_plan"
      | "micro_pack"
      | "sponsored_offer";
    planTier?: "free" | "annual" | "multi_year";
    packCode?: string;
    durationDays?: number;
    label: string;
  }
> = {
  annual_plan: {
    amountMillimes: 49_000,
    purpose: "annual_plan",
    planTier: "annual",
    durationDays: 365,
    label: "Annual Student Plan (1 Academic Year)",
  },
  multi_year_plan: {
    amountMillimes: 119_000,
    purpose: "multi_year_plan",
    planTier: "multi_year",
    durationDays: 1095,
    label: "Multi-Year Student Plan (3 Years + History)",
  },
  pfe_prep_pack: {
    amountMillimes: 19_000,
    purpose: "micro_pack",
    planTier: "free",
    packCode: "pfe_prep",
    durationDays: 120,
    label: "PFE Prep & 1-Click Apply Micro-Pack",
  },
  mock_interview_pack: {
    amountMillimes: 15_000,
    purpose: "micro_pack",
    planTier: "free",
    packCode: "mock_interview",
    durationDays: 60,
    label: "Practical Mock Interview Micro-Pack",
  },
  sponsored_offer: {
    amountMillimes: 79_000,
    purpose: "sponsored_offer",
    label: "Company Sponsored Internship Offer (30 Days)",
  },
};

export const DEFAULT_PLACEMENT_FEE_MILLIMES = 250_000; // 250 TND

/**
 * Initiates a TND checkout session for Konnect, Flouci, or ClickToPay (with local sandbox fallback).
 */
export async function initiateTndCheckout(params: {
  userId: string;
  companyId?: string;
  productCode: TndProductCode;
  provider: "konnect" | "flouci" | "clicktopay";
  idempotencyKey?: string;
}) {
  const db = getDb();
  const env = getEnv();
  const product = TND_CATALOG[params.productCode];
  const idemKey = params.idempotencyKey ?? `chk_${randomUUID()}`;

  const [existing] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.idempotencyKey, idemKey))
    .limit(1);

  if (existing) {
    return {
      transactionId: existing.id,
      externalRef: existing.externalRef!,
      provider: existing.provider,
      amountMillimes: existing.amountMillimes,
      currency: existing.currency,
      status: existing.status,
      paymentUrl:
        typeof existing.metadata.paymentUrl === "string"
          ? existing.metadata.paymentUrl
          : `${env.BETTER_AUTH_URL}/checkout/sandbox?ref=${existing.externalRef}`,
    };
  }

  const externalRef = `${params.provider}_${randomUUID()}`;
  const sandboxUrl = `${env.BETTER_AUTH_URL}/checkout/sandbox?provider=${params.provider}&ref=${externalRef}`;

  const [created] = await db
    .insert(paymentTransactions)
    .values({
      userId: params.userId,
      companyId: params.companyId ?? null,
      provider: params.provider,
      externalRef,
      idempotencyKey: idemKey,
      amountMillimes: product.amountMillimes,
      currency: "TND",
      purpose: product.purpose,
      status: "pending",
      metadata: {
        productCode: params.productCode,
        label: product.label,
        paymentUrl: sandboxUrl,
      },
    })
    .returning();

  return {
    transactionId: created.id,
    externalRef,
    provider: created.provider,
    amountMillimes: created.amountMillimes,
    currency: created.currency,
    status: created.status,
    paymentUrl: sandboxUrl,
  };
}

/**
 * Idempotently verifies and completes a TND payment webhook, granting student entitlements.
 */
export async function processPaymentWebhook(params: {
  provider: "konnect" | "flouci" | "clicktopay";
  externalRef: string;
  status: "completed" | "failed";
}) {
  const db = getDb();

  const [txRow] = await db
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.externalRef, params.externalRef))
    .limit(1);

  if (!txRow || txRow.provider !== params.provider) {
    throw new AppError(
      404,
      "PAYMENT_NOT_FOUND",
      "Payment transaction was not found"
    );
  }

  if (txRow.status === "completed") {
    return { transaction: txRow, alreadyProcessed: true };
  }

  if (params.status === "failed") {
    const [failed] = await db
      .update(paymentTransactions)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(paymentTransactions.id, txRow.id))
      .returning();
    return { transaction: failed, alreadyProcessed: false };
  }

  const now = new Date();
  const productCode = String(txRow.metadata.productCode ?? "") as TndProductCode;
  const product = TND_CATALOG[productCode];

  const completed = await db.transaction(async (tx) => {
    const [updatedTx] = await tx
      .update(paymentTransactions)
      .set({
        status: "completed",
        verifiedAt: now,
        updatedAt: now,
      })
      .where(eq(paymentTransactions.id, txRow.id))
      .returning();

    if (txRow.userId && product?.planTier) {
      const endsAt = product.durationDays
        ? new Date(now.getTime() + product.durationDays * 86_400_000)
        : null;

      await tx.insert(subscriptions).values({
        userId: txRow.userId,
        planTier: product.planTier,
        status: "active",
        packCode: product.packCode ?? null,
        startsAt: now,
        endsAt,
      });
    }

    return updatedTx;
  });

  return { transaction: completed, alreadyProcessed: false };
}
