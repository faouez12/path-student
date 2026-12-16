import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { GET as authGet, POST as authPost } from "@/app/api/auth/[...all]/route";
import { getAuth } from "@/server/auth";
import { requireAuth, requireRole } from "@/server/auth/guards";
import { closeDb, getDb } from "@/server/db";
import { subscriptions, users } from "@/server/db/schema";
import {
  ForbiddenError,
  PaymentRequiredError,
  RateLimitError,
  UnauthorizedError,
} from "@/server/http/errors";
import { closeRedis, getRedis } from "@/server/redis";
import { enforceRateLimit } from "@/server/redis/rate-limit";
import {
  assertInternshipApplyEligible,
  getStudentEntitlements,
} from "@/server/services/entitlements";

describe("Phase B2: Better Auth, RBAC, Entitlements & Rate Limiting", () => {
  const createdUserIds: string[] = [];
  const createdRateLimitKeys: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    if (createdRateLimitKeys.length > 0) {
      await redis.del(...createdRateLimitKeys.map((k) => `rl:${k}`));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("signs up, authenticates via cookie, and enforces RBAC roles (BE-201 & BE-202)", async () => {
    const email = `student-${randomUUID()}@test.tn`;
    const req = new Request("http://localhost:3000/api/auth/sign-up/email", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Yassine Test",
        email,
        password: "StrongPassword123!",
      }),
    });

    const res = await authPost(req);
    expect(res.status).toBe(200);

    const payload = (await res.json()) as {
      user: { id: string; email: string; role?: string };
    };
    expect(payload.user.email).toBe(email);
    createdUserIds.push(payload.user.id);

    const setCookie = res.headers.get("set-cookie");
    expect(setCookie).toBeTruthy();

    const sessionCookie = setCookie!.split(";")[0];
    const authedHeaders = new Headers({ cookie: sessionCookie });

    const authCtx = await requireAuth(authedHeaders);
    expect(authCtx.user.id).toBe(payload.user.id);
    expect(authCtx.user.role).toBe("student");

    await expect(requireRole(["student"], authedHeaders)).resolves.toMatchObject({
      user: { id: payload.user.id },
    });
    await expect(requireRole(["company"], authedHeaders)).rejects.toBeInstanceOf(
      ForbiddenError
    );
    await expect(requireAuth(new Headers())).rejects.toBeInstanceOf(
      UnauthorizedError
    );

    // Confirm /api/auth/get-session GET handler responds cleanly
    const getSessionRes = await authGet(
      new Request("http://localhost:3000/api/auth/get-session", {
        headers: authedHeaders,
      })
    );
    expect(getSessionRes.status).toBe(200);
    // Keep reference to getAuth() verified
    expect(getAuth()).toBeDefined();
  });

  it("evaluates Free, PFE Pack, and Multi-Year student entitlements (BE-202)", async () => {
    const db = getDb();
    const userId = `entitlement-test-${randomUUID()}`;
    await db.insert(users).values({
      id: userId,
      name: "Sarra Plan Test",
      email: `plan-${randomUUID()}@test.tn`,
      role: "student",
    });
    createdUserIds.push(userId);

    // 1. Free tier
    const freeEnt = await getStudentEntitlements(userId);
    expect(freeEnt.planTier).toBe("free");
    expect(freeEnt.maxDreamJobs).toBe(1);
    expect(freeEnt.canOneClickApply).toBe(false);

    expect(() =>
      assertInternshipApplyEligible({
        entitlements: freeEnt,
        readinessPct: 60,
        minReadinessPct: 70,
      })
    ).toThrow(ForbiddenError);

    expect(() =>
      assertInternshipApplyEligible({
        entitlements: freeEnt,
        readinessPct: 75,
        minReadinessPct: 70,
      })
    ).toThrow(PaymentRequiredError);

    // 2. Micro-pack (pfe_prep) unlocks 1-click apply on free tier
    await db.insert(subscriptions).values({
      userId,
      planTier: "free",
      status: "active",
      packCode: "pfe_prep",
    });
    const packEnt = await getStudentEntitlements(userId);
    expect(packEnt.canOneClickApply).toBe(true);
    expect(packEnt.maxDreamJobs).toBe(1);

    // 3. Multi-year unlocks everything
    await db.insert(subscriptions).values({
      userId,
      planTier: "multi_year",
      status: "active",
    });
    const multiEnt = await getStudentEntitlements(userId);
    expect(multiEnt.planTier).toBe("multi_year");
    expect(multiEnt.maxDreamJobs).toBeNull();
    expect(multiEnt.unlimitedRetests).toBe(true);
    expect(multiEnt.multiYearHistory).toBe(true);
  });

  it("enforces Redis sliding-window rate limits (BE-203)", async () => {
    const key = `test-rl-${randomUUID()}`;
    createdRateLimitKeys.push(key);
    const rule = { windowSeconds: 30, maxRequests: 2 };

    const first = await enforceRateLimit(key, rule);
    const second = await enforceRateLimit(key, rule);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    await expect(enforceRateLimit(key, rule)).rejects.toBeInstanceOf(
      RateLimitError
    );
  });
});
