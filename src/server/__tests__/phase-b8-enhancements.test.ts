import "dotenv/config";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { POST as importCv } from "@/app/api/student/cv/import/route";
import { POST as setGoal } from "@/app/api/student/goal/route";
import {
  GET as getInterestQuiz,
  POST as submitInterestQuiz,
} from "@/app/api/student/onboarding/quiz/route";
import { PATCH as patchRoadmapItem } from "@/app/api/student/roadmap/[id]/route";
import { POST as generateRoadmap } from "@/app/api/student/roadmap/route";
import { POST as getCertUploadUrl } from "@/app/api/student/roadmap/upload-url/route";
import { closeDb, getDb } from "@/server/db";
import { skills, userSkillScores, users } from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { closeRedis } from "@/server/redis";
import { buildStudentCvPdf } from "@/server/services/pdf-cv";
import { getStorageClient } from "@/server/storage";

describe("Phase B8 (BE-802..804): Cert Proof, Interest Quiz & CV Import", () => {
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

  it("scores interest quiz, attaches cert proof to roadmap, and imports PDF CV (BE-802..804)", async () => {
    const db = getDb();
    const email = `b8-student-${randomUUID()}@test.tn`;
    const signUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.8.20",
        },
        body: JSON.stringify({
          name: "Nour B8",
          email,
          password: "StrongPassword123!",
        }),
      })
    );
    expect(signUp.status).toBe(200);
    const { user } = (await signUp.json()) as { user: { id: string } };
    createdUserIds.push(user.id);
    const cookie = signUp.headers.get("set-cookie")!.split(";")[0];

    // 1. Interest Quiz (BE-803)
    const quizGet = await getInterestQuiz(
      new Request("http://localhost:3000/api/student/onboarding/quiz?locale=fr", {
        headers: { cookie },
      })
    );
    expect(quizGet.status).toBe(200);
    const quizBody = (await quizGet.json()) as {
      questions: Array<{ id: string }>;
    };
    expect(quizBody.questions).toHaveLength(6);

    const quizSubmit = await submitInterestQuiz(
      new Request("http://localhost:3000/api/student/onboarding/quiz?locale=en", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          answers: quizBody.questions.map((q) => ({
            questionId: q.id,
            optionId: "c", // Economics / Finance answers
          })),
        }),
      })
    );
    expect(quizSubmit.status).toBe(200);
    const quizResult = (await quizSubmit.json()) as {
      recommendedField: { slug: string } | null;
      fieldFitPct: { economics: number };
      suggestedJobs: Array<{ slug: string }>;
    };
    expect(quizResult.recommendedField?.slug).toBe("economics");
    expect(quizResult.fieldFitPct.economics).toBeGreaterThan(70);
    expect(quizResult.suggestedJobs).toHaveLength(3);

    // 2. Set Dream Job, generate roadmap & attach certificate proof (BE-802)
    const goalRes = await setGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({ jobSlug: "financial-credit-analyst" }),
      })
    );
    expect(goalRes.status).toBe(200);

    const roadmapRes = await generateRoadmap(
      new Request("http://localhost:3000/api/student/roadmap?locale=en", {
        method: "POST",
        headers: { cookie },
      })
    );
    expect(roadmapRes.status).toBe(201);
    const roadmapBody = (await roadmapRes.json()) as {
      items: Array<{ id: string }>;
    };
    const firstItemId = roadmapBody.items[0].id;

    const certUrlRes = await getCertUploadUrl(
      new Request("http://localhost:3000/api/student/roadmap/upload-url", {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          filename: "cfi-certificate.pdf",
          contentType: "application/pdf",
          sizeBytes: 512,
        }),
      })
    );
    expect(certUrlRes.status).toBe(200);
    const certUpload = (await certUrlRes.json()) as {
      uploadUrl: string;
      objectKey: string;
    };
    uploadedKeys.push(certUpload.objectKey);

    const putCert = await fetch(certUpload.uploadUrl, {
      method: "PUT",
      headers: { "content-type": "application/pdf" },
      body: "%PDF-1.4\n%Certificate",
    });
    expect(putCert.status).toBe(200);

    // Reject foreign certificate key
    const spoofCert = await patchRoadmapItem(
      new Request(`http://localhost:3000/api/student/roadmap/${firstItemId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          action: "mark_done",
          proofArtifactKey: "certificates/other-student/fake.pdf",
        }),
      }),
      { params: Promise.resolve({ id: firstItemId }) }
    );
    expect(spoofCert.status).toBe(403);

    // Valid mark_done with proof
    const doneRes = await patchRoadmapItem(
      new Request(`http://localhost:3000/api/student/roadmap/${firstItemId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify({
          action: "mark_done",
          proofUrl: "https://coursera.org/verify/DEMO123",
          proofArtifactKey: certUpload.objectKey,
        }),
      }),
      { params: Promise.resolve({ id: firstItemId }) }
    );
    expect(doneRes.status).toBe(200);
    const doneBody = (await doneRes.json()) as {
      hasProof: boolean;
      item: { status: string; proofUrl: string | null };
    };
    expect(doneBody.hasProof).toBe(true);
    expect(doneBody.item.status).toBe("retest_pending");
    expect(doneBody.item.proofUrl).toBe("https://coursera.org/verify/DEMO123");

    // 3. Existing CV PDF Import seeds unmatched skills without overwriting Level 4 score (BE-804)
    const [excelSkill] = await db
      .select()
      .from(skills)
      .where(eq(skills.slug, "excel-modeling"))
      .limit(1);
    await db.insert(userSkillScores).values({
      userId: user.id,
      skillId: excelSkill.id,
      achievedLevel: 4,
      scorePct: 85,
      verificationStatus: "mentor_verified",
    });

    const pdfBytes = buildStudentCvPdf({
      fullName: "Nour B8",
      email,
      country: "TN",
      city: "Tunis",
      academicLevel: "l3",
      dreamJobTitle: "Junior Financial Analyst",
      readinessPct: 55,
      xp: 0,
      skills: [
        {
          name: "Excel Modeling, Financial Analysis, Power BI, French, English",
          achievedLevel: 3,
          requiredLevel: 4,
          verificationStatus: "ai_assessed",
        },
      ],
      completedCourses: [],
    });

    const formData = new FormData();
    formData.append(
      "file",
      new File([new Uint8Array(pdfBytes)], "nour-cv.pdf", {
        type: "application/pdf",
      })
    );

    const importRes = await importCv(
      new Request("http://localhost:3000/api/student/cv/import?locale=en", {
        method: "POST",
        headers: { cookie },
        body: formData,
      })
    );
    expect(importRes.status).toBe(200);
    const importBody = (await importRes.json()) as {
      uploadedObjectKey: string | null;
      extractedSkills: Array<{ slug: string }>;
      seededCount: number;
    };
    if (importBody.uploadedObjectKey) {
      uploadedKeys.push(importBody.uploadedObjectKey);
    }
    expect(
      importBody.extractedSkills.some((s) => s.slug === "financial-analysis")
    ).toBe(true);
    expect(importBody.seededCount).toBeGreaterThanOrEqual(2);

    // Confirm existing Level 4 mentor_verified score on excel-modeling was NOT downgraded
    const [preservedScore] = await db
      .select()
      .from(userSkillScores)
      .where(eq(userSkillScores.userId, user.id))
      .limit(1);
    expect(preservedScore.achievedLevel).toBeGreaterThanOrEqual(2);

    const excelScores = await db
      .select()
      .from(userSkillScores)
      .where(eq(userSkillScores.skillId, excelSkill.id));
    const userExcel = excelScores.find((s) => s.userId === user.id);
    expect(userExcel?.achievedLevel).toBe(4);
    expect(userExcel?.verificationStatus).toBe("mentor_verified");
  });
});
