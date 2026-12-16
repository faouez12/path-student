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

async function initGatewaySession(params: {
  provider: "konnect" | "flouci" | "clicktopay";
  amountMillimes: number;
  orderId: string;
  fetcher: typeof fetch;
}): Promise<{ externalRef: string; paymentUrl: string; mode: "live" | "sandbox" }> {
  const env = getEnv();

  if (
    params.provider === "konnect" &&
    env.KONNECT_API_KEY &&
    env.KONNECT_RECEIVER_WALLET_ID
  ) {
    const res = await params.fetcher(
      "https://api.konnect.network/api/v2/payments/init-payment",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": env.KONNECT_API_KEY,
        },
        body: JSON.stringify({
          receiverWalletId: env.KONNECT_RECEIVER_WALLET_ID,
          amount: params.amountMillimes,
          token: "TND",
          orderId: params.orderId,
          webhook: `${env.BETTER_AUTH_URL}/api/payments/webhook/konnect`,
          successUrl: `${env.BETTER_AUTH_URL}/billing/success`,
          failUrl: `${env.BETTER_AUTH_URL}/billing/failed`,
        }),
      }
    );

    if (!res.ok) {
      throw new AppError(
        502,
        "KONNECT_INIT_FAILED",
        `Konnect payment init failed (${res.status})`
      );
    }

    const data = (await res.json()) as { payUrl: string; paymentRef: string };
    return {
      externalRef: data.paymentRef,
      paymentUrl: data.payUrl,
      mode: "live",
    };
  }

  if (
    params.provider === "flouci" &&
    env.FLOUCI_APP_TOKEN &&
    env.FLOUCI_APP_SECRET
  ) {
    const res = await params.fetcher(
      "https://developers.flouci.com/api/generate_payment",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          app_token: env.FLOUCI_APP_TOKEN,
          app_secret: env.FLOUCI_APP_SECRET,
          amount: params.amountMillimes,
          accept_card: "true",
          session_timeout_secs: 1200,
          success_link: `${env.BETTER_AUTH_URL}/billing/success`,
          fail_link: `${env.BETTER_AUTH_URL}/billing/failed`,
          developer_tracking_id: params.orderId,
        }),
      }
    );

    if (!res.ok) {
      throw new AppError(
        502,
        "FLOUCI_INIT_FAILED",
        `Flouci payment init failed (${res.status})`
      );
    }

    const data = (await res.json()) as {
      result?: { link?: string; payment_id?: string };
    };
    if (!data.result?.payment_id || !data.result?.link) {
      throw new AppError(502, "FLOUCI_INVALID_RESPONSE", "Invalid Flouci payload");
    }

    return {
      externalRef: data.result.payment_id,
      paymentUrl: data.result.link,
      mode: "live",
    };
  }

  const externalRef = `${params.provider}_${randomUUID()}`;
  return {
    externalRef,
    paymentUrl: `${env.BETTER_AUTH_URL}/checkout/sandbox?provider=${params.provider}&ref=${externalRef}`,
    mode: "sandbox",
  };
}

async function verifyGatewayStatus(params: {
  provider: "konnect" | "flouci" | "clicktopay";
  externalRef: string;
  reportedStatus: "completed" | "failed";
  fetcher: typeof fetch;
}): Promise<"completed" | "failed"> {
  const env = getEnv();

  if (params.provider === "konnect" && env.KONNECT_API_KEY) {
    const res = await params.fetcher(
      `https://api.konnect.network/api/v2/payments/${encodeURIComponent(params.externalRef)}`,
      { headers: { "x-api-key": env.KONNECT_API_KEY } }
    );
    if (!res.ok) {
      throw new AppError(502, "KONNECT_VERIFY_FAILED", "Failed to verify Konnect payment");
    }
    const body = (await res.json()) as { payment?: { status?: string } };
    return body.payment?.status === "completed" ? "completed" : "failed";
  }

  if (
    params.provider === "flouci" &&
    env.FLOUCI_APP_TOKEN &&
    env.FLOUCI_APP_SECRET
  ) {
    const res = await params.fetcher(
      `https://developers.flouci.com/api/verify_payment/${encodeURIComponent(params.externalRef)}`,
      {
        headers: {
          apppublic: env.FLOUCI_APP_TOKEN,
          appsecret: env.FLOUCI_APP_SECRET,
        },
      }
    );
    if (!res.ok) {
      throw new AppError(502, "FLOUCI_VERIFY_FAILED", "Failed to verify Flouci payment");
    }
    const body = (await res.json()) as { result?: { status?: string } };
    return body.result?.status === "SUCCESS" ? "completed" : "failed";
  }

  return params.reportedStatus;
}

/**
 * Initiates a TND checkout session via Konnect, Flouci, or ClickToPay (live or sandbox).
 */
export async function initiateTndCheckout(params: {
  userId: string;
  companyId?: string;
  productCode: TndProductCode;
  provider: "konnect" | "flouci" | "clicktopay";
  idempotencyKey?: string;
  fetcher?: typeof fetch;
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

  const gateway = await initGatewaySession({
    provider: params.provider,
    amountMillimes: product.amountMillimes,
    orderId: idemKey,
    fetcher: params.fetcher ?? fetch,
  });

  const [created] = await db
    .insert(paymentTransactions)
    .values({
      userId: params.userId,
      companyId: params.companyId ?? null,
      provider: params.provider,
      externalRef: gateway.externalRef,
      idempotencyKey: idemKey,
      amountMillimes: product.amountMillimes,
      currency: "TND",
      purpose: product.purpose,
      status: "pending",
      metadata: {
        productCode: params.productCode,
        label: product.label,
        paymentUrl: gateway.paymentUrl,
        mode: gateway.mode,
      },
    })
    .returning();

  return {
    transactionId: created.id,
    externalRef: gateway.externalRef,
    provider: created.provider,
    amountMillimes: created.amountMillimes,
    currency: created.currency,
    status: created.status,
    mode: gateway.mode,
    paymentUrl: gateway.paymentUrl,
  };
}

/**
 * Idempotently verifies and completes a TND payment webhook, granting entitlements.
 */
export async function processPaymentWebhook(params: {
  provider: "konnect" | "flouci" | "clicktopay";
  externalRef: string;
  status: "completed" | "failed";
  fetcher?: typeof fetch;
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

  const verifiedStatus = await verifyGatewayStatus({
    provider: params.provider,
    externalRef: params.externalRef,
    reportedStatus: params.status,
    fetcher: params.fetcher ?? fetch,
  });

  if (verifiedStatus === "failed") {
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
