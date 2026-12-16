import "dotenv/config";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { PUT as upsertMentorProfile } from "@/app/api/mentor/profile/route";
import { POST as submitMentorReview } from "@/app/api/mentor/reviews/[id]/route";
import { GET as listMentorReviews } from "@/app/api/mentor/reviews/route";
import { POST as answerQuestion } from "@/app/api/questions/[id]/answer/route";
import {
  GET as listQuestions,
  POST as askQuestion,
} from "@/app/api/questions/route";
import { GET as getMultiYearHistory } from "@/app/api/student/history/route";
import {
  GET as listStudentProjects,
  POST as submitStudentProject,
} from "@/app/api/student/projects/route";
import { POST as getProjectUploadUrl } from "@/app/api/student/projects/upload-url/route";
import { closeDb, getDb } from "@/server/db";
import {
  skillScoreHistory,
  skills,
  studentProfiles,
  subscriptions,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { closeRedis } from "@/server/redis";
import { getStorageClient } from "@/server/storage";

describe("Phase B6: Mentor Verification, Q&A & Multi-Year History", () => {
  const createdUserIds: string[] = [];
  const uploadedKeys: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }

    const s3 = getStorageClient();
    const { S3_BUCKET } = getEnv();
    for (const key of uploadedKeys) {
      await s3
        .send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }))
        .catch(() => {});
    }

    await Promise.all([closeDb(), closeRedis()]);
  });

  it("uploads project, upgrades skill via Mentor review, answers Q&A, and tracks Multi-Year history (BE-601..604)", async () => {
    const db = getDb();

    // Create Student & Mentor users
    const studentEmail = `b6-student-${randomUUID()}@test.tn`;
    const studentSignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.1.11",
        },
        body: JSON.stringify({
          name: "Malek B6",
          email: studentEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(studentSignUp.status).toBe(200);
    const studentData = (await studentSignUp.json()) as { user: { id: string } };
    createdUserIds.push(studentData.user.id);
    const studentCookie = studentSignUp.headers.get("set-cookie")!.split(";")[0];

    await db.insert(studentProfiles).values({
      userId: studentData.user.id,
      xp: 50,
    });

    const mentorEmail = `b6-mentor-${randomUUID()}@test.tn`;
    const mentorSignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.1.12",
        },
        body: JSON.stringify({
          name: "Karim Senior Mentor",
          email: mentorEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(mentorSignUp.status).toBe(200);
    const mentorData = (await mentorSignUp.json()) as { user: { id: string } };
    createdUserIds.push(mentorData.user.id);
    await db
      .update(users)
      .set({ role: "mentor" })
      .where(eq(users.id, mentorData.user.id));

    const mentorSignIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.1.13",
        },
        body: JSON.stringify({
          email: mentorEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const mentorCookie = mentorSignIn.headers.get("set-cookie")!.split(";")[0];

    // 1. Student gets presigned upload URL and uploads PDF to MinIO (BE-601)
    const uploadUrlRes = await getProjectUploadUrl(
      new Request("http://localhost:3000/api/student/projects/upload-url", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          filename: "react-dashboard-report.pdf",
          contentType: "application/pdf",
          sizeBytes: 1024,
        }),
      })
    );
    expect(uploadUrlRes.status).toBe(200);
    const { uploadUrl, objectKey } = (await uploadUrlRes.json()) as {
      uploadUrl: string;
      objectKey: string;
    };
    uploadedKeys.push(objectKey);

    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "content-type": "application/pdf" },
      body: "%PDF-1.4\n%Sample PFE Report",
    });
    expect(putRes.status).toBe(200);

    // Reject foreign artifactKey
    const badKeyRes = await submitStudentProject(
      new Request("http://localhost:3000/api/student/projects", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          skillSlug: "react-ts",
          projectTitle: "Spoofed Project",
          artifactKey: "projects/another-user/file.pdf",
        }),
      })
    );
    expect(badKeyRes.status).toBe(403);

    // Valid project submission
    const projectRes = await submitStudentProject(
      new Request("http://localhost:3000/api/student/projects", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          skillSlug: "react-ts",
          projectTitle: "Tunisian E-Commerce Admin UI",
          projectUrl: "https://github.com/example/admin-ui",
          artifactKey: objectKey,
          studentNotes: "Built with Next.js, TypeScript, and clean state hooks.",
        }),
      })
    );
    expect(projectRes.status).toBe(201);
    const projectBody = (await projectRes.json()) as { project: { id: string } };

    const myProjectsRes = await listStudentProjects(
      new Request("http://localhost:3000/api/student/projects", {
        headers: { cookie: studentCookie },
      })
    );
    expect(myProjectsRes.status).toBe(200);
    const myProjectsBody = (await myProjectsRes.json()) as {
      projects: Array<{ artifactDownloadUrl: string | null }>;
    };
    expect(myProjectsBody.projects[0].artifactDownloadUrl).toContain(
      "http://localhost:9000/"
    );

    // 2. Mentor sets profile, lists queue, and approves project -> 'mentor_verified' (BE-602)
    const mentorProfRes = await upsertMentorProfile(
      new Request("http://localhost:3000/api/mentor/profile", {
        method: "PUT",
        headers: { "content-type": "application/json", cookie: mentorCookie },
        body: JSON.stringify({
          headline: "Staff Frontend Engineer",
          yearsExperience: 7,
          specialties: ["react-ts", "nextjs-backend"],
          languages: ["fr", "en"],
        }),
      })
    );
    expect(mentorProfRes.status).toBe(200);

    const queueRes = await listMentorReviews(
      new Request("http://localhost:3000/api/mentor/reviews?status=pending", {
        headers: { cookie: mentorCookie },
      })
    );
    expect(queueRes.status).toBe(200);
    const queueBody = (await queueRes.json()) as {
      reviews: Array<{ id: string }>;
    };
    expect(queueBody.reviews.some((r) => r.id === projectBody.project.id)).toBe(
      true
    );

    const approveRes = await submitMentorReview(
      new Request(
        `http://localhost:3000/api/mentor/reviews/${projectBody.project.id}`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: mentorCookie },
          body: JSON.stringify({
            decision: "approved",
            awardedLevel: 4,
            mentorFeedback:
              "Clean TypeScript component boundaries and solid error handling.",
          }),
        }
      ),
      { params: Promise.resolve({ id: projectBody.project.id }) }
    );
    expect(approveRes.status).toBe(200);
    const approveBody = (await approveRes.json()) as {
      review: { status: string };
      upgradedSkill: { achievedLevel: number; verificationStatus: string };
    };
    expect(approveBody.review.status).toBe("approved");
    expect(approveBody.upgradedSkill.achievedLevel).toBe(4);
    expect(approveBody.upgradedSkill.verificationStatus).toBe("mentor_verified");

    // Verify DB score & XP bonus
    const [reactSkill] = await db
      .select()
      .from(skills)
      .where(eq(skills.slug, "react-ts"))
      .limit(1);
    const [savedScore] = await db
      .select()
      .from(userSkillScores)
      .where(eq(userSkillScores.userId, studentData.user.id))
      .limit(1);
    expect(savedScore.skillId).toBe(reactSkill.id);
    expect(savedScore.verificationStatus).toBe("mentor_verified");

    const [updatedStudentProfile] = await db
      .select()
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, studentData.user.id))
      .limit(1);
    expect(updatedStudentProfile.xp).toBe(100);

    // Re-reviewing is blocked (409)
    const duplicateReview = await submitMentorReview(
      new Request(
        `http://localhost:3000/api/mentor/reviews/${projectBody.project.id}`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: mentorCookie },
          body: JSON.stringify({
            decision: "approved",
            awardedLevel: 5,
            mentorFeedback: "Duplicate review attempt.",
          }),
        }
      ),
      { params: Promise.resolve({ id: projectBody.project.id }) }
    );
    expect(duplicateReview.status).toBe(409);

    // 3. Mentor Q&A flow (BE-603)
    const askRes = await askQuestion(
      new Request("http://localhost:3000/api/questions", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          skillSlug: "react-ts",
          questionText:
            "How should I structure React Server Components vs Client Components in Next.js?",
        }),
      })
    );
    expect(askRes.status).toBe(201);
    const askBody = (await askRes.json()) as { question: { id: string } };

    const answerRes = await answerQuestion(
      new Request(
        `http://localhost:3000/api/questions/${askBody.question.id}/answer`,
        {
          method: "POST",
          headers: { "content-type": "application/json", cookie: mentorCookie },
          body: JSON.stringify({
            answerText:
              "Keep data fetching in Server Components and push only interactive hooks/events to Client leaves.",
          }),
        }
      ),
      { params: Promise.resolve({ id: askBody.question.id }) }
    );
    expect(answerRes.status).toBe(200);

    const listQRes = await listQuestions(
      new Request("http://localhost:3000/api/questions?status=answered", {
        headers: { cookie: studentCookie },
      })
    );
    expect(listQRes.status).toBe(200);
    const listQBody = (await listQRes.json()) as {
      questions: Array<{ id: string; status: string }>;
    };
    expect(
      listQBody.questions.some(
        (q) => q.id === askBody.question.id && q.status === "answered"
      )
    ).toBe(true);

    // 4. Multi-year history gate + snapshots (BE-604)
    const blockedHistory = await getMultiYearHistory(
      new Request("http://localhost:3000/api/student/history", {
        headers: { cookie: studentCookie },
      })
    );
    expect(blockedHistory.status).toBe(402);

    await db.insert(skillScoreHistory).values({
      userId: studentData.user.id,
      skillId: reactSkill.id,
      achievedLevel: 2,
      scorePct: 45,
      verificationStatus: "ai_assessed",
      academicYear: "2025-2026",
    });

    await db.insert(subscriptions).values({
      userId: studentData.user.id,
      planTier: "multi_year",
      status: "active",
    });

    const historyRes = await getMultiYearHistory(
      new Request("http://localhost:3000/api/student/history?locale=en", {
        headers: { cookie: studentCookie },
      })
    );
    expect(historyRes.status).toBe(200);
    const historyBody = (await historyRes.json()) as {
      years: Array<{
        academicYear: string;
        mentorVerifiedCount: number;
        averageSkillLevel: number;
      }>;
    };
    expect(historyBody.years.length).toBeGreaterThanOrEqual(2);
    expect(historyBody.years[0].academicYear).toBe("2025-2026");
    expect(
      historyBody.years.some((y) => y.mentorVerifiedCount >= 1)
    ).toBe(true);
  });
});
