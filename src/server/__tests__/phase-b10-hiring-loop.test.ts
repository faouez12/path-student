import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import {
  GET as listMessages,
  POST as sendMessage,
} from "@/app/api/applications/[id]/messages/route";
import {
  GET as listSlots,
  POST as proposeSlot,
  PATCH as respondSlot,
} from "@/app/api/applications/[id]/slots/route";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { POST as createOffer } from "@/app/api/company/offers/route";
import { PUT as upsertCompanyProfile } from "@/app/api/company/profile/route";
import { POST as applyInternship } from "@/app/api/internships/[id]/apply/route";
import {
  GET as getNotifications,
  PATCH as markNotificationsRead,
} from "@/app/api/notifications/route";
import { GET as getPublicPortfolio } from "@/app/api/public/portfolio/[slug]/route";
import { POST as setGoal } from "@/app/api/student/goal/route";
import { PATCH as setPortfolioSlug } from "@/app/api/student/portfolio/slug/route";
import { closeDb, getDb } from "@/server/db";
import {
  applications,
  jobSkills,
  jobs,
  paymentTransactions,
  studentProfiles,
  subscriptions,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { resetEnvCache } from "@/server/env";
import { closeRedis } from "@/server/redis";
import { sendPlatformEmail } from "@/server/services/mailer";
import {
  initiateTndCheckout,
  processPaymentWebhook,
} from "@/server/services/payments";

describe("Phase B10: Notifications, Interview Flow, Public Portfolio & Live TND Verify", () => {
  const createdUserIds: string[] = [];
  const createdPaymentRefs: string[] = [];

  afterAll(async () => {
    delete process.env.KONNECT_API_KEY;
    delete process.env.KONNECT_RECEIVER_WALLET_ID;
    resetEnvCache();

    const db = getDb();
    for (const ref of createdPaymentRefs) {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.externalRef, ref));
    }
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("runs interview slots, messaging, notifications, and public portfolio (BE-1001..1003)", async () => {
    const db = getDb();

    // Create Student, Bystander Student, and Company
    const studentUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.10.1",
        },
        body: JSON.stringify({
          name: "Lina B10",
          email: `b10-stu-${randomUUID()}@test.tn`,
          password: "StrongPassword123!",
        }),
      })
    );
    const studentData = (await studentUp.json()) as { user: { id: string } };
    createdUserIds.push(studentData.user.id);
    const studentCookie = studentUp.headers.get("set-cookie")!.split(";")[0];

    const bystanderUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.10.2",
        },
        body: JSON.stringify({
          name: "Bystander B10",
          email: `b10-by-${randomUUID()}@test.tn`,
          password: "StrongPassword123!",
        }),
      })
    );
    const bystanderData = (await bystanderUp.json()) as { user: { id: string } };
    createdUserIds.push(bystanderData.user.id);
    const bystanderCookie = bystanderUp.headers.get("set-cookie")!.split(";")[0];

    const compEmail = `b10-comp-${randomUUID()}@test.tn`;
    const compUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.10.3",
        },
        body: JSON.stringify({
          name: "Sfax Cloud HR",
          email: compEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const compData = (await compUp.json()) as { user: { id: string } };
    createdUserIds.push(compData.user.id);
    await db
      .update(users)
      .set({ role: "company" })
      .where(eq(users.id, compData.user.id));

    const compIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.10.4",
        },
        body: JSON.stringify({
          email: compEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const companyCookie = compIn.headers.get("set-cookie")!.split(";")[0];

    await upsertCompanyProfile(
      new Request("http://localhost:3000/api/company/profile", {
        method: "PUT",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          companyName: "Sfax Cloud",
          slug: `sfax-cloud-${randomUUID().slice(0, 6)}`,
          industry: "Cloud",
          city: "Sfax",
        }),
      })
    );

    const offerRes = await createOffer(
      new Request("http://localhost:3000/api/company/offers", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          fieldSlug: "it",
          title: "PFE Next.js & Postgres",
          description: "Build scalable web apps in Sfax with Next.js.",
          city: "Sfax",
          skills: [{ slug: "react-ts", requiredLevel: 3, weight: 10 }],
        }),
      })
    );
    const { offer } = (await offerRes.json()) as { offer: { id: string } };

    // Student prepares profile, readiness >= 70%, annual plan, applies
    await db.insert(studentProfiles).values({
      userId: studentData.user.id,
      city: "Sfax",
      xp: 120,
    });
    await setGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ jobSlug: "frontend-developer" }),
      })
    );
    const [feJob] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.slug, "frontend-developer"))
      .limit(1);
    const reqs = await db
      .select()
      .from(jobSkills)
      .where(eq(jobSkills.jobId, feJob.id));
    await db.insert(userSkillScores).values(
      reqs.map((r) => ({
        userId: studentData.user.id,
        skillId: r.skillId,
        achievedLevel: r.requiredLevel,
        scorePct: 85,
        verificationStatus: "mentor_verified" as const,
      }))
    );
    await db.insert(subscriptions).values({
      userId: studentData.user.id,
      planTier: "annual",
      status: "active",
    });

    const applyRes = await applyInternship(
      new Request(`http://localhost:3000/api/internships/${offer.id}/apply`, {
        method: "POST",
        headers: { cookie: studentCookie },
      }),
      { params: Promise.resolve({ id: offer.id }) }
    );
    expect(applyRes.status).toBe(201);
    const { application } = (await applyRes.json()) as {
      application: { id: string };
    };

    // Company proposes interview slot -> student notified -> student confirms -> stage becomes 'interview' (BE-1002)
    const start = new Date(Date.now() + 86_400_000).toISOString();
    const end = new Date(Date.now() + 86_400_000 + 30 * 60_000).toISOString();
    const proposeRes = await proposeSlot(
      new Request(`http://localhost:3000/api/applications/${application.id}/slots`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          startsAt: start,
          endsAt: end,
          meetingUrl: "https://meet.example.tn/sfax-pfe",
        }),
      }),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(proposeRes.status).toBe(201);
    const { slot } = (await proposeRes.json()) as { slot: { id: string } };

    // Student checks notifications (BE-1001)
    const notifRes = await getNotifications(
      new Request("http://localhost:3000/api/notifications?unreadOnly=true", {
        headers: { cookie: studentCookie },
      })
    );
    expect(notifRes.status).toBe(200);
    const notifBody = (await notifRes.json()) as {
      unreadCount: number;
      notifications: Array<{ id: string; type: string }>;
    };
    expect(notifBody.unreadCount).toBe(1);
    expect(notifBody.notifications[0].type).toBe("interview_invite");

    const markAllRes = await markNotificationsRead(
      new Request("http://localhost:3000/api/notifications", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ markAll: true }),
      })
    );
    expect(markAllRes.status).toBe(200);

    // Student confirms interview slot -> application advances to 'interview'
    const confirmRes = await respondSlot(
      new Request(`http://localhost:3000/api/applications/${application.id}/slots`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ slotId: slot.id, action: "confirm" }),
      }),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(confirmRes.status).toBe(200);

    const [updatedApp] = await db
      .select()
      .from(applications)
      .where(eq(applications.id, application.id))
      .limit(1);
    expect(updatedApp.stage).toBe("interview");

    const slotsRes = await listSlots(
      new Request(`http://localhost:3000/api/applications/${application.id}/slots`, {
        headers: { cookie: studentCookie },
      }),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(slotsRes.status).toBe(200);

    // Messaging + Bystander RBAC rejection
    const bystanderAttempt = await sendMessage(
      new Request(
        `http://localhost:3000/api/applications/${application.id}/messages`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            cookie: bystanderCookie,
          },
          body: JSON.stringify({ messageText: "Intruder message" }),
        }
      ),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(bystanderAttempt.status).toBe(403);

    const msgRes = await sendMessage(
      new Request(
        `http://localhost:3000/api/applications/${application.id}/messages`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: studentCookie },
          body: JSON.stringify({
            messageText: "Thank you! Confirmed for the interview slot.",
          }),
        }
      ),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(msgRes.status).toBe(201);

    const listMsgRes = await listMessages(
      new Request(
        `http://localhost:3000/api/applications/${application.id}/messages`,
        { headers: { cookie: companyCookie } }
      ),
      { params: Promise.resolve({ id: application.id }) }
    );
    expect(listMsgRes.status).toBe(200);
    const listMsgBody = (await listMsgRes.json()) as {
      messages: Array<{ messageText: string }>;
    };
    expect(listMsgBody.messages).toHaveLength(1);

    // Public Shareable Portfolio (BE-1003) — never exposes email
    const slug = `lina-${randomUUID().slice(0, 6)}`;
    const setSlugRes = await setPortfolioSlug(
      new Request("http://localhost:3000/api/student/portfolio/slug", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ publicSlug: slug, isPublicProfile: true }),
      })
    );
    expect(setSlugRes.status).toBe(200);

    const publicRes = await getPublicPortfolio(
      new Request(`http://localhost:3000/api/public/portfolio/${slug}?locale=en`),
      { params: Promise.resolve({ slug }) }
    );
    expect(publicRes.status).toBe(200);
    const publicBody = (await publicRes.json()) as {
      portfolio: Record<string, unknown>;
    };
    expect(publicBody.portfolio.name).toBe("Lina B10");
    expect(publicBody.portfolio.readinessPct).toBe(100);
    expect(publicBody.portfolio.email).toBeUndefined();
  });

  it("verifies live Konnect server-to-server gateway status and Resend mailer (BE-1001 & BE-1004)", async () => {
    const prevResendKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "";
    resetEnvCache();
    const emailSandbox = await sendPlatformEmail({
      to: "test@example.tn",
      subject: "Hello",
      text: "Body",
    });
    expect(emailSandbox.mode).toBe("sandbox_log");
    process.env.RESEND_API_KEY = prevResendKey ?? "";
    resetEnvCache();

    process.env.KONNECT_API_KEY = "test-konnect-key";
    process.env.KONNECT_RECEIVER_WALLET_ID = "wallet-123";
    resetEnvCache();

    const db = getDb();
    const userId = `konnect-live-${randomUUID()}`;
    await db.insert(users).values({
      id: userId,
      name: "Gateway Student",
      email: `gw-${randomUUID()}@test.tn`,
      role: "student",
    });
    createdUserIds.push(userId);

    const liveRef = `live_ref_${randomUUID()}`;
    createdPaymentRefs.push(liveRef);
    const mockFetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/init-payment")) {
        return new Response(
          JSON.stringify({
            payUrl: `https://konnect.network/pay/${liveRef}`,
            paymentRef: liveRef,
          }),
          { status: 200 }
        );
      }
      // Server verify endpoint reports 'pending' even if webhook spoofed 'completed'
      return new Response(
        JSON.stringify({ payment: { status: "pending" } }),
        { status: 200 }
      );
    };

    const session = await initiateTndCheckout({
      userId,
      productCode: "annual_plan",
      provider: "konnect",
      fetcher: mockFetcher,
    });
    expect(session.mode).toBe("live");
    expect(session.externalRef).toBe(liveRef);

    const spoofAttempt = await processPaymentWebhook({
      provider: "konnect",
      externalRef: liveRef,
      status: "completed",
      fetcher: mockFetcher,
    });
    expect(spoofAttempt.transaction.status).toBe("failed");
  });
});
