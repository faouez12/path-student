import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { GET as listCandidates } from "@/app/api/company/candidates/route";
import { PUT as upsertCompanyProfile } from "@/app/api/company/profile/route";
import {
  GET as listCompanySimulations,
  POST as createSimulation,
} from "@/app/api/company/simulations/route";
import { POST as finishExaminer } from "@/app/api/examiner/[sessionId]/finish/route";
import { POST as submitExaminerTurn } from "@/app/api/examiner/[sessionId]/turn/route";
import { POST as startExaminer } from "@/app/api/examiner/start/route";
import { POST as submitQuest } from "@/app/api/quests/[attemptId]/submit/route";
import { POST as startQuest } from "@/app/api/quests/start/route";
import { POST as submitSimulation } from "@/app/api/simulations/[id]/submit/route";
import { GET as browseSimulations } from "@/app/api/simulations/route";
import { closeDb, getDb } from "@/server/db";
import {
  studentProfiles,
  subscriptions,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { closeRedis } from "@/server/redis";
import { computeIntegrityScore } from "@/server/services/integrity";

describe("Phase B9: Integrity Telemetry, Adaptive AI Examiner & Job Simulations", () => {
  const createdUserIds: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("computes quest anti-cheat integrity score and surfaces it to companies (BE-902)", async () => {
    expect(
      computeIntegrityScore({ tabSwitches: 1, pasteCount: 0, focusLossMs: 5000 })
    ).toMatchObject({ integrityScore: 100, integrityFlag: "clean" });

    expect(
      computeIntegrityScore({ tabSwitches: 4, pasteCount: 3, focusLossMs: 65000 })
    ).toMatchObject({ integrityScore: 9, integrityFlag: "high_risk" });

    const db = getDb();
    const studentEmail = `b9-int-${randomUUID()}@test.tn`;
    const signUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.9.1",
        },
        body: JSON.stringify({
          name: "Integrity Student",
          email: studentEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const { user } = (await signUp.json()) as { user: { id: string } };
    createdUserIds.push(user.id);
    const studentCookie = signUp.headers.get("set-cookie")!.split(";")[0];

    const startRes = await startQuest(
      new Request("http://localhost:3000/api/quests/start", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ questSlug: "demo-it-quest" }),
      })
    );
    const startBody = (await startRes.json()) as {
      attemptId: string;
      tasks: Array<{ id: string; taskType: string }>;
    };

    const submitRes = await submitQuest(
      new Request(
        `http://localhost:3000/api/quests/${startBody.attemptId}/submit`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: studentCookie },
          body: JSON.stringify({
            answers: startBody.tasks.map((t) => ({
              taskId: t.id,
              response:
                t.taskType === "case_study"
                  ? "b"
                  : t.taskType === "mcq"
                  ? "a"
                  : "Using parameterized queries and immutable React state updates prevents the bug.",
            })),
            telemetry: { tabSwitches: 3, pasteCount: 1, focusLossMs: 32000 },
          }),
        }
      ),
      { params: Promise.resolve({ attemptId: startBody.attemptId }) }
    );
    expect(submitRes.status).toBe(200);
    const submitBody = (await submitRes.json()) as {
      attempt: { integrityScore: number; integrityFlag: string };
    };
    // 100 - 2*12 - 15 - 5 = 56
    expect(submitBody.attempt.integrityScore).toBe(56);
    expect(submitBody.attempt.integrityFlag).toBe("review_recommended");

    // Verify company candidates endpoint exposes avgIntegrityScore
    const compEmail = `b9-comp-${randomUUID()}@test.tn`;
    const compUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.9.2",
        },
        body: JSON.stringify({
          name: "B9 Company",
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
          "x-forwarded-for": "10.0.9.3",
        },
        body: JSON.stringify({
          email: compEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const compCookie = compIn.headers.get("set-cookie")!.split(";")[0];

    const candsRes = await listCandidates(
      new Request("http://localhost:3000/api/company/candidates", {
        headers: { cookie: compCookie },
      })
    );
    expect(candsRes.status).toBe(200);
    const candsBody = (await candsRes.json()) as {
      candidates: Array<{ userId: string; avgIntegrityScore: number | null }>;
    };
    const found = candsBody.candidates.find((c) => c.userId === user.id);
    expect(found?.avgIntegrityScore).toBe(56);
  });

  it("runs multi-turn Coursera-style AI Examiner and Forage-style job simulations (BE-901, BE-903, BE-904)", async () => {
    const db = getDb();

    // Student setup
    const email = `b9-exam-${randomUUID()}@test.tn`;
    const signUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.9.4",
        },
        body: JSON.stringify({
          name: "Examiner Student",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    const { user } = (await signUp.json()) as { user: { id: string } };
    createdUserIds.push(user.id);
    const studentCookie = signUp.headers.get("set-cookie")!.split(";")[0];
    await db.insert(studentProfiles).values({ userId: user.id, xp: 0 });

    // Mock interview gated on Free tier (402)
    const gatedMock = await startExaminer(
      new Request("http://localhost:3000/api/examiner/start", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          mode: "mock_interview",
          jobSlug: "frontend-developer",
        }),
      })
    );
    expect(gatedMock.status).toBe(402);

    // Skill exam runs 3 adaptive turns -> updates user_skill_scores
    const startExam = await startExaminer(
      new Request("http://localhost:3000/api/examiner/start?locale=en", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          mode: "skill_exam",
          skillSlug: "sql-data",
          targetLevel: 3,
        }),
      })
    );
    expect(startExam.status).toBe(201);
    const examData = (await startExam.json()) as {
      sessionId: string;
      turnNumber: number;
      examinerPrompt: string;
    };
    expect(examData.turnNumber).toBe(1);

    const turn1 = await submitExaminerTurn(
      new Request(
        `http://localhost:3000/api/examiner/${examData.sessionId}/turn`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: studentCookie },
          body: JSON.stringify({
            answer:
              "First I inspect the SQL query execution plan using EXPLAIN ANALYZE, verify join keys and missing indexes, and measure latency step by step because unindexed joins cause slowdowns.",
          }),
        }
      ),
      { params: Promise.resolve({ sessionId: examData.sessionId }) }
    );
    expect(turn1.status).toBe(200);
    const turn1Body = (await turn1.json()) as {
      turnScorePct: number;
      nextTurn: { turnNumber: number; examinerPrompt: string } | null;
    };
    expect(turn1Body.turnScorePct).toBeGreaterThanOrEqual(75);
    expect(turn1Body.nextTurn?.turnNumber).toBe(2);

    const turn2 = await submitExaminerTurn(
      new Request(
        `http://localhost:3000/api/examiner/${examData.sessionId}/turn`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: studentCookie },
          body: JSON.stringify({
            answer:
              "An edge case is NULL values inside NOT IN subqueries or duplicate rows from one-to-many joins; I prevent it using explicit LEFT JOIN checks and unit tests on real data.",
          }),
        }
      ),
      { params: Promise.resolve({ sessionId: examData.sessionId }) }
    );
    expect(turn2.status).toBe(200);
    const turn2Body = (await turn2.json()) as {
      nextTurn: { turnNumber: number } | null;
    };
    expect(turn2Body.nextTurn?.turnNumber).toBe(3);

    const turn3 = await submitExaminerTurn(
      new Request(
        `http://localhost:3000/api/examiner/${examData.sessionId}/turn`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: studentCookie },
          body: JSON.stringify({
            answer:
              "Finally I verify row counts and aggregate totals against source tables before deploying the query fix.",
          }),
        }
      ),
      { params: Promise.resolve({ sessionId: examData.sessionId }) }
    );
    expect(turn3.status).toBe(200);
    const turn3Body = (await turn3.json()) as {
      nextTurn: unknown;
      readyToFinish: boolean;
    };
    expect(turn3Body.nextTurn).toBeNull();
    expect(turn3Body.readyToFinish).toBe(true);

    const finishRes = await finishExaminer(
      new Request(
        `http://localhost:3000/api/examiner/${examData.sessionId}/finish`,
        {
          method: "POST",
          headers: { cookie: studentCookie },
        }
      ),
      { params: Promise.resolve({ sessionId: examData.sessionId }) }
    );
    expect(finishRes.status).toBe(200);
    const finishBody = (await finishRes.json()) as {
      session: { status: string; finalScorePct: number; achievedLevel: number };
    };
    expect(finishBody.session.status).toBe("completed");
    expect(finishBody.session.finalScorePct).toBeGreaterThanOrEqual(70);

    const scores = await db
      .select()
      .from(userSkillScores)
      .where(eq(userSkillScores.userId, user.id));
    expect(scores).toHaveLength(1);

    // Activate mock_interview pack -> mock_interview starts cleanly
    await db.insert(subscriptions).values({
      userId: user.id,
      planTier: "free",
      status: "active",
      packCode: "mock_interview",
    });
    const mockRes = await startExaminer(
      new Request("http://localhost:3000/api/examiner/start", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          mode: "mock_interview",
          jobSlug: "frontend-developer",
        }),
      })
    );
    expect(mockRes.status).toBe(201);

    // Company Job Simulation ("Forage" style, BE-904)
    const compEmail = `b9-sim-${randomUUID()}@test.tn`;
    const compUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.9.5",
        },
        body: JSON.stringify({
          name: "Sim Partner",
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
          "x-forwarded-for": "10.0.9.6",
        },
        body: JSON.stringify({
          email: compEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const compCookie = compIn.headers.get("set-cookie")!.split(";")[0];

    await upsertCompanyProfile(
      new Request("http://localhost:3000/api/company/profile", {
        method: "PUT",
        headers: { "content-type": "application/json", cookie: compCookie },
        body: JSON.stringify({
          companyName: "Tunis Sim Labs",
          slug: `tunis-sim-${randomUUID().slice(0, 6)}`,
          industry: "Software",
          city: "Tunis",
        }),
      })
    );

    const createSimRes = await createSimulation(
      new Request("http://localhost:3000/api/company/simulations", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: compCookie },
        body: JSON.stringify({
          fieldSlug: "it",
          skillSlug: "react-ts",
          title: "Debug Our Checkout Cart State",
          description:
            "Reproduce and resolve a real race condition in our Tunisian e-commerce cart.",
          tasks: ["Identify state mutation", "Write clean TypeScript fix"],
          expectedDeliverable: "Root cause summary + fixed React hook code",
          estimatedHours: 2,
          badgeLabel: "Tunis Sim Labs — React Challenger",
        }),
      })
    );
    expect(createSimRes.status).toBe(201);
    const { simulation } = (await createSimRes.json()) as {
      simulation: { id: string };
    };

    const companySims = await listCompanySimulations(
      new Request("http://localhost:3000/api/company/simulations", {
        headers: { cookie: compCookie },
      })
    );
    expect(companySims.status).toBe(200);

    const submitSimRes = await submitSimulation(
      new Request(`http://localhost:3000/api/simulations/${simulation.id}/submit`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          submissionText:
            "I identified that the cart reducer mutated the item quantity directly without cloning the array, and also lacked an AbortController when rapid clicks happened. Using immutable updates and cleanup resolved the race condition completely.",
          artifactUrl: "https://github.com/example/cart-fix",
        }),
      }),
      { params: Promise.resolve({ id: simulation.id }) }
    );
    expect(submitSimRes.status).toBe(200);
    const submitSimBody = (await submitSimRes.json()) as {
      badgeLabel: string | null;
      submission: { badgeAwarded: boolean };
    };
    expect(submitSimBody.submission.badgeAwarded).toBe(true);
    expect(submitSimBody.badgeLabel).toBe("Tunis Sim Labs — React Challenger");

    const browseSimRes = await browseSimulations(
      new Request("http://localhost:3000/api/simulations?field=it", {
        headers: { cookie: studentCookie },
      })
    );
    expect(browseSimRes.status).toBe(200);
    const browseSimBody = (await browseSimRes.json()) as {
      simulations: Array<{ id: string; completedBadge: boolean }>;
    };
    expect(
      browseSimBody.simulations.find((s) => s.id === simulation.id)?.completedBadge
    ).toBe(true);
  });
});
