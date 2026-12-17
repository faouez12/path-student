import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { GET as getFields } from "@/app/api/fields/route";
import { GET as getJobDetail } from "@/app/api/jobs/[slug]/route";
import { GET as getJobs } from "@/app/api/jobs/route";
import {
  GET as getDiagnostic,
  POST as postDiagnostic,
} from "@/app/api/student/diagnostic/route";
import { POST as postCustomGoal } from "@/app/api/student/custom-goal/route";
import {
  GET as getGoal,
  POST as postGoal,
} from "@/app/api/student/goal/route";
import { PATCH as patchOnboarding } from "@/app/api/student/onboarding/route";
import { closeDb, getDb } from "@/server/db";
import { jobs, subscriptions, users } from "@/server/db/schema";
import { closeRedis } from "@/server/redis";

describe("Phase B3: Discovery, Onboarding & Goal", () => {
  const createdUserIds: string[] = [];
  const createdJobIds: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const jobId of createdJobIds) {
      await db.delete(jobs).where(eq(jobs.id, jobId));
    }
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("serves localized fields and filtered job catalog (BE-301)", async () => {
    const fieldsRes = await getFields(
      new Request("http://localhost:3000/api/fields?locale=en")
    );
    expect(fieldsRes.status).toBe(200);
    const fieldsBody = (await fieldsRes.json()) as {
      fields: Array<{ slug: string; jobCount: number }>;
    };
    expect(fieldsBody.fields.map((f) => f.slug)).toEqual([
      "it",
      "management",
      "economics",
    ]);

    const jobsRes = await getJobs(
      new Request("http://localhost:3000/api/jobs?field=it&remote=true&locale=en")
    );
    expect(jobsRes.status).toBe(200);
    const jobsBody = (await jobsRes.json()) as {
      jobs: Array<{ slug: string; workMode: string }>;
    };
    expect(jobsBody.jobs.length).toBeGreaterThanOrEqual(1);
    expect(jobsBody.jobs.every((j) => j.workMode === "remote")).toBe(true);

    const detailRes = await getJobDetail(
      new Request("http://localhost:3000/api/jobs/frontend-developer?locale=fr"),
      { params: Promise.resolve({ slug: "frontend-developer" }) }
    );
    expect(detailRes.status).toBe(200);
    const detailBody = (await detailRes.json()) as {
      job: {
        slug: string;
        skills: Array<{ slug: string }>;
        backupJobs: Array<{ slug: string }>;
      };
    };
    expect(detailBody.job.skills.length).toBeGreaterThanOrEqual(6);
    expect(detailBody.job.backupJobs.length).toBeGreaterThanOrEqual(1);

    const notFoundRes = await getJobDetail(
      new Request("http://localhost:3000/api/jobs/non-existent"),
      { params: Promise.resolve({ slug: "non-existent" }) }
    );
    expect(notFoundRes.status).toBe(404);
  });

  it("completes 3-step onboarding and enforces Dream Job plan gate (BE-303 & BE-304)", async () => {
    const email = `b3-student-${randomUUID()}@test.tn`;
    const signUpRes = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Ines B3",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signUpRes.status).toBe(200);
    const signUpBody = (await signUpRes.json()) as { user: { id: string } };
    createdUserIds.push(signUpBody.user.id);

    const cookie = signUpRes.headers.get("set-cookie")!.split(";")[0];

    // Onboarding update
    const onboardingRes = await patchOnboarding(
      new Request("http://localhost:3000/api/student/onboarding", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          preferredLocale: "fr",
          country: "TN",
          city: "Tunis",
          academicLevel: "l3",
          fieldSlug: "it",
          interests: ["web", "ui"],
        }),
      })
    );
    expect(onboardingRes.status).toBe(200);
    const onboardingBody = (await onboardingRes.json()) as {
      profile: { onboardingCompleted: boolean };
      suggestedJobs: Array<{ slug: string }>;
    };
    expect(onboardingBody.profile.onboardingCompleted).toBe(true);
    expect(onboardingBody.suggestedJobs.length).toBe(3);

    // Set 1st dream job (allowed on Free tier)
    const setGoalRes = await postGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ jobSlug: "frontend-developer" }),
      })
    );
    expect(setGoalRes.status).toBe(200);

    // Attempt to switch to a 2nd dream job on Free tier -> 402
    const switchBlockedRes = await postGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ jobSlug: "erp-consultant" }),
      })
    );
    expect(switchBlockedRes.status).toBe(402);

    // Upgrade to Annual -> switch succeeds
    const db = getDb();
    await db.insert(subscriptions).values({
      userId: signUpBody.user.id,
      planTier: "annual",
      status: "active",
    });

    const switchAllowedRes = await postGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ jobSlug: "erp-consultant" }),
      })
    );
    expect(switchAllowedRes.status).toBe(200);

    const getGoalRes = await getGoal(
      new Request("http://localhost:3000/api/student/goal", {
        headers: { cookie },
      })
    );
    expect(getGoalRes.status).toBe(200);
    const goalData = (await getGoalRes.json()) as {
      dreamJob: { slug: string } | null;
      backupJobs: Array<{ slug: string }>;
    };
    expect(goalData.dreamJob?.slug).toBe("erp-consultant");
    expect(goalData.backupJobs.length).toBeGreaterThanOrEqual(1);

    // Dynamic diagnostic calibration quiz with mandatory "I don't know" option
    const diagGetRes = await getDiagnostic(
      new Request("http://localhost:3000/api/student/diagnostic?jobSlug=frontend-developer&locale=en", {
        headers: { cookie },
      })
    );
    expect(diagGetRes.status).toBe(200);
    const diagGetBody = (await diagGetRes.json()) as {
      questions: Array<{
        skillSlug: string;
        options: Array<{ id: string; level: number }>;
      }>;
    };
    expect(diagGetBody.questions.length).toBeGreaterThanOrEqual(4);
    expect(
      diagGetBody.questions.every((q) => q.options.some((o) => o.level === 0))
    ).toBe(true);

    const diagPostRes = await postDiagnostic(
      new Request("http://localhost:3000/api/student/diagnostic?locale=en", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          jobSlug: "frontend-developer",
          answers: diagGetBody.questions.map((q, idx) => ({
            skillSlug: q.skillSlug,
            selectedLevel: idx === 0 ? 0 : 3,
          })),
        }),
      })
    );
    expect(diagPostRes.status).toBe(200);
    const diagPostBody = (await diagPostRes.json()) as {
      xpAwarded: number;
      readiness: { readinessPct: number };
      roadmapItems: Array<unknown>;
    };
    expect(diagPostBody.xpAwarded).toBe(50);
    expect(diagPostBody.readiness.readinessPct).toBeGreaterThan(0);
    expect(diagPostBody.roadmapItems.length).toBeGreaterThanOrEqual(1);
  });

  it("creates a private custom dream job with skills without leaking into public /api/jobs", async () => {
    const email = `customgoal-${randomUUID().slice(0, 8)}@pathstudent.tn`;
    const signUpRes = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          password: "Password123!",
          name: "Custom Role Student",
          role: "student",
        }),
      })
    );
    expect(signUpRes.status).toBe(200);
    const signUpBody = (await signUpRes.json()) as { user: { id: string } };
    createdUserIds.push(signUpBody.user.id);
    const cookie = (signUpRes.headers.get("set-cookie") ?? "").split(";")[0];

    const customRes = await postCustomGoal(
      new Request("http://localhost:3000/api/student/custom-goal?locale=en", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          fieldSlug: "it",
          customTitle: "Spatial Robotics UI Engineer",
          locale: "en",
        }),
      })
    );
    expect(customRes.status).toBe(201);
    const customBody = (await customRes.json()) as {
      job: { id: string; slug: string; title: string; skills: Array<{ slug: string }> };
    };
    createdJobIds.push(customBody.job.id);
    expect(customBody.job.slug.startsWith("custom-")).toBe(true);
    expect(customBody.job.skills.length).toBeGreaterThanOrEqual(4);

    // Ensure custom user job is omitted from public catalog listing
    const publicJobsRes = await getJobs(
      new Request("http://localhost:3000/api/jobs?locale=en&field=it&q=Spatial")
    );
    expect(publicJobsRes.status).toBe(200);
    const publicJobsBody = (await publicJobsRes.json()) as {
      jobs: Array<{ slug: string }>;
    };
    expect(
      publicJobsBody.jobs.some((j) => j.slug === customBody.job.slug)
    ).toBe(false);
  });
});
