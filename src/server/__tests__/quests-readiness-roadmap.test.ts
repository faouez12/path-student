import "dotenv/config";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { POST as submitQuest } from "@/app/api/quests/[attemptId]/submit/route";
import { GET as listQuests } from "@/app/api/quests/route";
import { POST as startQuest } from "@/app/api/quests/start/route";
import { POST as exportCv } from "@/app/api/student/cv/export/route";
import { GET as getGaps } from "@/app/api/student/gaps/route";
import { POST as postGoal } from "@/app/api/student/goal/route";
import { GET as getPortfolio } from "@/app/api/student/portfolio/route";
import { GET as getReadiness } from "@/app/api/student/readiness/route";
import { PATCH as patchRoadmapItem } from "@/app/api/student/roadmap/[id]/route";
import {
  GET as getRoadmap,
  POST as generateRoadmap,
} from "@/app/api/student/roadmap/route";
import { closeDb, getDb } from "@/server/db";
import { questAttempts, users } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { closeRedis, getRedis } from "@/server/redis";
import { getStorageClient } from "@/server/storage";

describe("Phase B4: Quests, Readiness %, Roadmap & CV Export", () => {
  const createdUserIds: string[] = [];
  const uploadedObjectKeys: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }

    const s3 = getStorageClient();
    const { S3_BUCKET } = getEnv();
    for (const key of uploadedObjectKeys) {
      await s3
        .send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }))
        .catch(() => {});
    }

    await Promise.all([closeDb(), closeRedis()]);
  });

  it("runs timed quest -> grades practically -> updates readiness, gaps, roadmap & CV (BE-401..405)", async () => {
    const email = `b4-student-${randomUUID()}@test.tn`;
    const signUpRes = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Amine B4",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signUpRes.status).toBe(200);
    const signUpBody = (await signUpRes.json()) as { user: { id: string } };
    createdUserIds.push(signUpBody.user.id);
    const cookie = signUpRes.headers.get("set-cookie")!.split(";")[0];

    // Set Dream Job: frontend-developer
    const goalRes = await postGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ jobSlug: "frontend-developer" }),
      })
    );
    expect(goalRes.status).toBe(200);

    // List IT quests
    const questsRes = await listQuests(
      new Request("http://localhost:3000/api/quests?field=it", {
        headers: { cookie },
      })
    );
    expect(questsRes.status).toBe(200);
    const questsBody = (await questsRes.json()) as {
      quests: Array<{ slug: string }>;
    };
    expect(questsBody.quests.some((q) => q.slug === "demo-it-quest")).toBe(true);

    // Start quest (BE-401)
    const startRes = await startQuest(
      new Request("http://localhost:3000/api/quests/start?locale=en", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ questSlug: "demo-it-quest" }),
      })
    );
    expect(startRes.status).toBe(201);
    const startBody = (await startRes.json()) as {
      attemptId: string;
      tasks: Array<{ id: string; taskType: string }>;
    };
    expect(startBody.tasks).toHaveLength(5);

    // Submit practical answers (BE-402)
    const answers = startBody.tasks.map((task) => {
      if (task.taskType === "code_debug") {
        return {
          taskId: task.id,
          response:
            "Array.push mutates in place so React sees the same reference. Fix with setItems([...items, newItem]) for immutability.",
        };
      }
      if (task.taskType === "case_study") {
        return { taskId: task.id, response: "b" };
      }
      if (task.taskType === "short_answer") {
        return {
          taskId: task.id,
          response:
            "This causes SQL injection vulnerability. Always use a parameterized query or prepared statement.",
        };
      }
      if (task.taskType === "mcq") {
        return { taskId: task.id, response: "a" };
      }
      return {
        taskId: task.id,
        response:
          "Hi team, we are delaying the production release by 24 hours to resolve an authentication bug and verify login security. Expected launch is tomorrow at 10:00.",
      };
    });

    const submitRes = await submitQuest(
      new Request(
        `http://localhost:3000/api/quests/${startBody.attemptId}/submit?locale=en`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({ answers }),
        }
      ),
      { params: Promise.resolve({ attemptId: startBody.attemptId }) }
    );
    expect(submitRes.status).toBe(200);
    const submitBody = (await submitRes.json()) as {
      attempt: {
        scorePct: number;
        achievedLevel: number;
        verificationStatus: string;
        xpAwarded: number;
      };
      readiness: {
        readinessPct: number;
        lowScoreAlert: boolean;
        backupJobs: Array<{ slug: string }>;
        gaps: Array<{ impactScore: number }>;
      };
    };
    expect(submitBody.attempt.scorePct).toBeGreaterThanOrEqual(90);
    expect(submitBody.attempt.achievedLevel).toBe(5);
    expect(submitBody.attempt.verificationStatus).toBe("ai_assessed");
    expect(submitBody.attempt.xpAwarded).toBeGreaterThanOrEqual(45);

    // Only 1 of 8 skills tested -> readiness < 50% triggers encouraging low-score backup jobs
    expect(submitBody.readiness.readinessPct).toBeGreaterThan(0);
    expect(submitBody.readiness.lowScoreAlert).toBe(true);
    expect(submitBody.readiness.backupJobs.length).toBeGreaterThanOrEqual(1);

    // Free plan blocks a 2nd attempt on the same quest (402)
    const retestBlocked = await startQuest(
      new Request("http://localhost:3000/api/quests/start", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ questSlug: "demo-it-quest" }),
      })
    );
    expect(retestBlocked.status).toBe(402);

    // Readiness & Gaps endpoints (BE-403)
    const readinessRes = await getReadiness(
      new Request("http://localhost:3000/api/student/readiness?locale=en", {
        headers: { cookie },
      })
    );
    expect(readinessRes.status).toBe(200);

    const gapsRes = await getGaps(
      new Request("http://localhost:3000/api/student/gaps?locale=en", {
        headers: { cookie },
      })
    );
    expect(gapsRes.status).toBe(200);
    const gapsBody = (await gapsRes.json()) as {
      gaps: Array<{ impactScore: number }>;
    };
    expect(gapsBody.gaps.length).toBeGreaterThanOrEqual(5);
    expect(gapsBody.gaps[0].impactScore).toBeGreaterThanOrEqual(
      gapsBody.gaps[1].impactScore
    );

    // Roadmap generation & mark-done -> retest prompt (BE-404)
    const genRoadmapRes = await generateRoadmap(
      new Request("http://localhost:3000/api/student/roadmap?locale=en", {
        method: "POST",
        headers: { cookie },
      })
    );
    expect(genRoadmapRes.status).toBe(201);
    const genRoadmapBody = (await genRoadmapRes.json()) as {
      items: Array<{ id: string; status: string }>;
    };
    expect(genRoadmapBody.items.length).toBeGreaterThanOrEqual(5);

    const markDoneRes = await patchRoadmapItem(
      new Request(
        `http://localhost:3000/api/student/roadmap/${genRoadmapBody.items[0].id}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({ action: "mark_done" }),
        }
      ),
      { params: Promise.resolve({ id: genRoadmapBody.items[0].id }) }
    );
    expect(markDoneRes.status).toBe(200);
    const markDoneBody = (await markDoneRes.json()) as {
      item: { status: string };
      retestRecommended: boolean;
    };
    expect(markDoneBody.item.status).toBe("retest_pending");
    expect(markDoneBody.retestRecommended).toBe(true);

    const roadmapListRes = await getRoadmap(
      new Request("http://localhost:3000/api/student/roadmap", {
        headers: { cookie },
      })
    );
    expect(roadmapListRes.status).toBe(200);

    // Portfolio & MinIO CV PDF Export (BE-405)
    const portfolioRes = await getPortfolio(
      new Request("http://localhost:3000/api/student/portfolio?locale=en", {
        headers: { cookie },
      })
    );
    expect(portfolioRes.status).toBe(200);
    const portfolioBody = (await portfolioRes.json()) as {
      student: { xp: number; streakDays: number };
      badges: Array<{ code: string }>;
    };
    expect(portfolioBody.student.xp).toBeGreaterThanOrEqual(45);
    expect(portfolioBody.student.streakDays).toBe(1);
    expect(portfolioBody.badges.some((b) => b.code === "first_quest")).toBe(true);

    const cvRes = await exportCv(
      new Request("http://localhost:3000/api/student/cv/export?locale=en", {
        method: "POST",
        headers: { cookie },
      })
    );
    expect(cvRes.status).toBe(200);
    const cvBody = (await cvRes.json()) as {
      objectKey: string;
      downloadUrl: string;
      sizeBytes: number;
    };
    uploadedObjectKeys.push(cvBody.objectKey);
    expect(cvBody.sizeBytes).toBeGreaterThan(200);
    expect(cvBody.downloadUrl).toContain("http://localhost:9000/");

    const downloaded = await fetch(cvBody.downloadUrl);
    expect(downloaded.status).toBe(200);
    const pdfText = await downloaded.text();
    expect(pdfText.startsWith("%PDF-1.4")).toBe(true);
  });

  it("rejects expired quest submissions with 410 QUEST_EXPIRED (BE-401)", async () => {
    const email = `b4-expired-${randomUUID()}@test.tn`;
    const signUpRes = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 200) + 1}`,
        },
        body: JSON.stringify({
          name: "Expired Quest Student",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signUpRes.status).toBe(200);
    const signUpBody = (await signUpRes.json()) as { user: { id: string } };
    createdUserIds.push(signUpBody.user.id);
    const cookie = signUpRes.headers.get("set-cookie")!.split(";")[0];

    const startRes = await startQuest(
      new Request("http://localhost:3000/api/quests/start", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ questSlug: "demo-it-quest" }),
      })
    );
    expect(startRes.status).toBe(201);
    const startBody = (await startRes.json()) as {
      attemptId: string;
      tasks: Array<{ id: string }>;
    };

    // Force-expire both Redis timer and DB expiresAt
    const redis = getRedis();
    if (redis.status === "wait") {
      await redis.connect();
    }
    await redis.del(`quest:timer:${startBody.attemptId}`);
    const db = getDb();
    await db
      .update(questAttempts)
      .set({ expiresAt: new Date(Date.now() - 60_000) })
      .where(eq(questAttempts.id, startBody.attemptId));

    const submitRes = await submitQuest(
      new Request(
        `http://localhost:3000/api/quests/${startBody.attemptId}/submit`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie },
          body: JSON.stringify({
            answers: [{ taskId: startBody.tasks[0].id, response: "test" }],
          }),
        }
      ),
      { params: Promise.resolve({ attemptId: startBody.attemptId }) }
    );
    expect(submitRes.status).toBe(410);
  });
});
