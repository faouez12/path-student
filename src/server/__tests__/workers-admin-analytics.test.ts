import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { GET as getAdminAnalytics } from "@/app/api/admin/analytics/route";
import {
  GET as getAdminCourses,
  POST as postAdminCourse,
} from "@/app/api/admin/courses/route";
import {
  GET as getAdminFields,
  PATCH as patchAdminField,
} from "@/app/api/admin/fields/route";
import { GET as getAdminInvoices } from "@/app/api/admin/invoices/route";
import {
  GET as getAdminPrompts,
  PUT as putAdminPrompt,
} from "@/app/api/admin/prompts/route";
import {
  GET as getAdminUsers,
  PATCH as patchAdminUser,
} from "@/app/api/admin/users/route";
import { POST as trackEvent } from "@/app/api/analytics/events/route";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { closeDb, getDb } from "@/server/db";
import {
  aiPrompts,
  analyticsEvents,
  courses,
  notificationLogs,
  studentProfiles,
  users,
} from "@/server/db/schema";
import { closeRedis } from "@/server/redis";
import { startEngagementWorker } from "@/server/workers";
import {
  findInactiveStudentsForNudge,
  scheduleInactivityNudges,
} from "@/server/workers/inactivity";
import { closeQueues } from "@/server/workers/queues";

describe("Phase B7: BullMQ Workers, Admin CMS & Analytics", () => {
  const createdUserIds: string[] = [];
  const createdCourseIds: string[] = [];
  const createdEventIds: string[] = [];
  let createdPromptKey: string | null = null;

  afterAll(async () => {
    const db = getDb();
    for (const id of createdCourseIds) {
      await db.delete(courses).where(eq(courses.id, id));
    }
    for (const id of createdEventIds) {
      await db.delete(analyticsEvents).where(eq(analyticsEvents.id, id));
    }
    if (createdPromptKey) {
      await db.delete(aiPrompts).where(eq(aiPrompts.key, createdPromptKey));
    }
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await closeQueues();
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("enqueues and processes 7-day inactivity nudges via BullMQ + Redis (BE-701)", async () => {
    const db = getDb();
    const email = `b7-inactive-${randomUUID()}@test.tn`;
    const signUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.2.1",
        },
        body: JSON.stringify({
          name: "Inactive Student",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signUp.status).toBe(200);
    const { user } = (await signUp.json()) as { user: { id: string } };
    createdUserIds.push(user.id);

    const eightDaysAgo = new Date(Date.now() - 8 * 86_400_000);
    await db.insert(studentProfiles).values({
      userId: user.id,
      lastActivityAt: eightDaysAgo,
    });

    const inactive = await findInactiveStudentsForNudge(7);
    expect(inactive.some((s) => s.userId === user.id)).toBe(true);

    const worker = startEngagementWorker();
    try {
      const queuedCount = await scheduleInactivityNudges(7);
      expect(queuedCount).toBeGreaterThanOrEqual(1);

      // Wait briefly for BullMQ worker to process the job from Redis
      let logs: Array<{ id: string }> = [];
      for (let i = 0; i < 20; i++) {
        logs = await db
          .select({ id: notificationLogs.id })
          .from(notificationLogs)
          .where(eq(notificationLogs.userId, user.id));
        if (logs.length > 0) break;
        await new Promise((r) => setTimeout(r, 100));
      }
      expect(logs.length).toBe(1);

      // Second scan skips already-nudged student
      const secondScan = await findInactiveStudentsForNudge(7);
      expect(secondScan.some((s) => s.userId === user.id)).toBe(false);
    } finally {
      await worker.close();
    }
  });

  it("enforces admin RBAC and handles CMS, users, invoices & funnel analytics (BE-702 & BE-703)", async () => {
    const db = getDb();

    // Non-admin student blocked
    const studentEmail = `b7-student-${randomUUID()}@test.tn`;
    const studentSignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.2.2",
        },
        body: JSON.stringify({
          name: "Regular Student",
          email: studentEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const studentData = (await studentSignUp.json()) as { user: { id: string } };
    createdUserIds.push(studentData.user.id);
    const studentCookie = studentSignUp.headers.get("set-cookie")!.split(";")[0];

    const blockedRes = await getAdminFields(
      new Request("http://localhost:3000/api/admin/fields", {
        headers: { cookie: studentCookie },
      })
    );
    expect(blockedRes.status).toBe(403);

    // Admin user
    const adminEmail = `b7-admin-${randomUUID()}@test.tn`;
    const adminSignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.2.3",
        },
        body: JSON.stringify({
          name: "Platform Admin",
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const adminData = (await adminSignUp.json()) as { user: { id: string } };
    createdUserIds.push(adminData.user.id);
    await db
      .update(users)
      .set({ role: "admin" })
      .where(eq(users.id, adminData.user.id));

    const adminSignIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.2.4",
        },
        body: JSON.stringify({
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const adminCookie = adminSignIn.headers.get("set-cookie")!.split(";")[0];

    // Toggle accounting field on and back off
    const enableAcc = await patchAdminField(
      new Request("http://localhost:3000/api/admin/fields", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({ slug: "accounting", isActive: true }),
      })
    );
    expect(enableAcc.status).toBe(200);
    await patchAdminField(
      new Request("http://localhost:3000/api/admin/fields", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({ slug: "accounting", isActive: false }),
      })
    );

    // Add curated course & list courses
    const courseRes = await postAdminCourse(
      new Request("http://localhost:3000/api/admin/courses", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          skillSlug: "react-ts",
          title: `Admin Test Course ${randomUUID().slice(0, 6)}`,
          provider: "Test Academy",
          url: "https://example.org/course",
          format: "short",
          durationWeeks: 2,
          isFree: true,
          priceTnd: 0,
          language: "fr",
        }),
      })
    );
    expect(courseRes.status).toBe(201);
    const courseBody = (await courseRes.json()) as { course: { id: string } };
    createdCourseIds.push(courseBody.course.id);

    const listCoursesRes = await getAdminCourses(
      new Request("http://localhost:3000/api/admin/courses", {
        headers: { cookie: adminCookie },
      })
    );
    expect(listCoursesRes.status).toBe(200);

    // Upsert & list AI prompt
    createdPromptKey = `test_prompt_${randomUUID().slice(0, 6)}`;
    const promptRes = await putAdminPrompt(
      new Request("http://localhost:3000/api/admin/prompts", {
        method: "PUT",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          key: createdPromptKey,
          version: 1,
          systemPrompt:
            "Evaluate Tunisian management case studies strictly using rubric criteria.",
          rubricSchema: { type: "object", required: ["score"] },
        }),
      })
    );
    expect(promptRes.status).toBe(200);
    const promptsListRes = await getAdminPrompts(
      new Request("http://localhost:3000/api/admin/prompts", {
        headers: { cookie: adminCookie },
      })
    );
    expect(promptsListRes.status).toBe(200);

    // Track funnel event & query Admin Analytics, Users, Invoices
    const eventRes = await trackEvent(
      new Request("http://localhost:3000/api/analytics/events", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: studentCookie,
          "x-forwarded-for": "10.0.2.5",
        },
        body: JSON.stringify({
          eventName: "screen_view",
          screen: "gap_report",
          properties: { field: "it" },
        }),
      })
    );
    expect(eventRes.status).toBe(201);
    const eventBody = (await eventRes.json()) as { eventId: string };
    createdEventIds.push(eventBody.eventId);

    const analyticsRes = await getAdminAnalytics(
      new Request("http://localhost:3000/api/admin/analytics", {
        headers: { cookie: adminCookie },
      })
    );
    expect(analyticsRes.status).toBe(200);
    const analyticsBody = (await analyticsRes.json()) as {
      totals: { students: number; questsSubmitted: number };
      funnelDropOff: Array<{ screen: string; eventName: string }>;
    };
    expect(analyticsBody.totals.students).toBeGreaterThanOrEqual(1);
    expect(
      analyticsBody.funnelDropOff.some(
        (f) => f.screen === "gap_report" && f.eventName === "screen_view"
      )
    ).toBe(true);

    // Admin Users & Invoices
    const usersRes = await getAdminUsers(
      new Request("http://localhost:3000/api/admin/users?role=student", {
        headers: { cookie: adminCookie },
      })
    );
    expect(usersRes.status).toBe(200);

    const patchUserRes = await patchAdminUser(
      new Request("http://localhost:3000/api/admin/users", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({ userId: studentData.user.id, isActive: false }),
      })
    );
    expect(patchUserRes.status).toBe(200);

    const invoicesRes = await getAdminInvoices(
      new Request("http://localhost:3000/api/admin/invoices", {
        headers: { cookie: adminCookie },
      })
    );
    expect(invoicesRes.status).toBe(200);
  });
});
