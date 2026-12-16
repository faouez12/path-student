import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import {
  GET as getDemoQuest,
  POST as postDemoQuest,
} from "@/app/api/demo/quest/route";
import { GET as getFields } from "@/app/api/fields/route";
import { GET as getJobDetail } from "@/app/api/jobs/[slug]/route";
import { GET as getJobs } from "@/app/api/jobs/route";
import {
  GET as getGoal,
  POST as postGoal,
} from "@/app/api/student/goal/route";
import { PATCH as patchOnboarding } from "@/app/api/student/onboarding/route";
import { closeDb, getDb } from "@/server/db";
import { subscriptions, users } from "@/server/db/schema";
import { closeRedis, getRedis } from "@/server/redis";

describe("Phase B3: Discovery, Demo Quest, Onboarding & Goal", () => {
  const createdUserIds: string[] = [];
  const createdDemoKeys: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    if (createdDemoKeys.length > 0) {
      await redis.del(...createdDemoKeys);
    }
    await redis.del("rl:demo:test-b3");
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

  it("runs visitor 5-question demo quest without leaking answers (BE-302)", async () => {
    const getRes = await getDemoQuest(
      new Request("http://localhost:3000/api/demo/quest?field=economics&locale=en")
    );
    expect(getRes.status).toBe(200);
    const getBody = (await getRes.json()) as {
      quest: {
        slug: string;
        tasks: Array<{
          id: string;
          taskType: string;
          payload: Record<string, unknown>;
        }>;
      };
    };
    expect(getBody.quest.tasks).toHaveLength(5);
    for (const task of getBody.quest.tasks) {
      expect(task.payload.correctOption).toBeUndefined();
      expect(task.payload.expectedNumber).toBeUndefined();
    }

    const answers = getBody.quest.tasks.map((task) => {
      if (task.taskType === "spreadsheet") {
        return { taskId: task.id, response: 500 };
      }
      if (task.taskType === "case_study" || task.taskType === "mcq") {
        return { taskId: task.id, response: "a" };
      }
      if (task.taskType === "short_answer") {
        return {
          taskId: task.id,
          response:
            "Higher borrowing cost and tighter credit conditions force SMEs to delay expansion.",
        };
      }
      return {
        taskId: task.id,
        response:
          "Une entreprise peut afficher un bénéfice comptable tout en manquant de trésorerie à cause des délais clients et des stocks immobilisés.",
      };
    });

    const postRes = await postDemoQuest(
      new Request("http://localhost:3000/api/demo/quest", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "test-b3",
        },
        body: JSON.stringify({
          questSlug: getBody.quest.slug,
          answers,
        }),
      })
    );
    expect(postRes.status).toBe(200);
    const postBody = (await postRes.json()) as {
      previewToken: string;
      totalScore: number;
      maxScore: number;
      readinessEstimatePct: number;
    };
    createdDemoKeys.push(`demo:preview:${postBody.previewToken}`);
    expect(postBody.maxScore).toBe(100);
    expect(postBody.totalScore).toBeGreaterThanOrEqual(80);
    expect(postBody.readinessEstimatePct).toBeGreaterThanOrEqual(80);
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
  });
});
