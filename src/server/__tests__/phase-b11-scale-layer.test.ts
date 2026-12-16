import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import {
  GET as getAdminPayouts,
  PATCH as settleAdminPayout,
} from "@/app/api/admin/mentor-payouts/route";
import { POST as upsertAdminSkill } from "@/app/api/admin/skills/route";
import {
  GET as listUniversities,
  POST as upsertUniversity,
} from "@/app/api/admin/universities/route";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { GET as getMentorEarnings } from "@/app/api/mentor/earnings/route";
import { POST as submitMentorReview } from "@/app/api/mentor/reviews/[id]/route";
import { GET as getUniversityAnalytics } from "@/app/api/university/analytics/route";
import { POST as enrollUniversityMember } from "@/app/api/university/members/route";
import { closeDb, getDb } from "@/server/db";
import {
  mentorReviews,
  skills,
  studentProfiles,
  universities,
  users,
} from "@/server/db/schema";
import { closeRedis } from "@/server/redis";
import { extractCatalogSkillsFromText } from "@/server/services/skill-extractor";

describe("Phase B11: ESCO Mapping, University Portal & Mentor Payout Ledger", () => {
  const createdUserIds: string[] = [];
  const createdSkillSlugs: string[] = [];
  const createdUniversitySlugs: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const slug of createdUniversitySlugs) {
      await db.delete(universities).where(eq(universities.slug, slug));
    }
    for (const slug of createdSkillSlugs) {
      await db.delete(skills).where(eq(skills.slug, slug));
    }
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("maps ESCO URIs/aliases, runs University portal, and credits Mentor payouts (BE-1101..1103)", async () => {
    const db = getDb();

    // Create Admin, University Admin, Student, and Mentor
    const adminEmail = `b11-admin-${randomUUID()}@test.tn`;
    const adminUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.1",
        },
        body: JSON.stringify({
          name: "B11 Admin",
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const adminData = (await adminUp.json()) as { user: { id: string } };
    createdUserIds.push(adminData.user.id);
    await db
      .update(users)
      .set({ role: "admin" })
      .where(eq(users.id, adminData.user.id));

    const adminIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.2",
        },
        body: JSON.stringify({
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const adminCookie = adminIn.headers.get("set-cookie")!.split(";")[0];

    // 1. ESCO URI + multilingual aliases (BE-1101)
    const customSkillSlug = `docker-containers-${randomUUID().slice(0, 6)}`;
    createdSkillSlugs.push(customSkillSlug);
    const escoUri = "http://data.europa.eu/esco/skill/test-docker-uri";

    const skillRes = await upsertAdminSkill(
      new Request("http://localhost:3000/api/admin/skills", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          slug: customSkillSlug,
          category: "tool",
          nameFr: "Conteneurisation Docker",
          nameEn: "Docker Containers",
          nameAr: "حاويات دوكر",
          descriptionFr: "Empaqueter et déployer via Docker Compose",
          descriptionEn: "Package and deploy services via Docker Compose",
          descriptionAr: "تغليف ونشر التطبيقات عبر Docker",
          escoUri,
          aliases: ["conteneurs", "دوكر"],
        }),
      })
    );
    expect(skillRes.status).toBe(201);

    const extracted = await extractCatalogSkillsFromText(
      "Expérience pratique avec conteneurs et دوكر en production."
    );
    const matchedCustom = extracted.mappedSkills.find(
      (s) => s.slug === customSkillSlug
    );
    expect(matchedCustom).toBeDefined();
    expect(matchedCustom?.escoUri).toBe(escoUri);

    // 2. University Portal (BE-1102)
    const uniAdminEmail = `b11-uni-${randomUUID()}@test.tn`;
    const uniAdminUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.3",
        },
        body: JSON.stringify({
          name: "ISG Career Center",
          email: uniAdminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const uniAdminData = (await uniAdminUp.json()) as { user: { id: string } };
    createdUserIds.push(uniAdminData.user.id);

    const uniSlug = `isg-tunis-${randomUUID().slice(0, 6)}`;
    createdUniversitySlugs.push(uniSlug);
    const createUniRes = await upsertUniversity(
      new Request("http://localhost:3000/api/admin/universities", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          name: "ISG Tunis",
          slug: uniSlug,
          city: "Tunis",
          adminEmail: uniAdminEmail,
          licenseSeats: 500,
        }),
      })
    );
    expect(createUniRes.status).toBe(201);

    const listUnisRes = await listUniversities(
      new Request("http://localhost:3000/api/admin/universities", {
        headers: { cookie: adminCookie },
      })
    );
    expect(listUnisRes.status).toBe(200);

    const uniIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.4",
        },
        body: JSON.stringify({
          email: uniAdminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const uniCookie = uniIn.headers.get("set-cookie")!.split(";")[0];

    const stuEmail = `b11-stu-${randomUUID()}@test.tn`;
    const stuUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.5",
        },
        body: JSON.stringify({
          name: "Sami ISG",
          email: stuEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const stuData = (await stuUp.json()) as { user: { id: string } };
    createdUserIds.push(stuData.user.id);
    await db.insert(studentProfiles).values({ userId: stuData.user.id });

    const enrollRes = await enrollUniversityMember(
      new Request("http://localhost:3000/api/university/members", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: uniCookie },
        body: JSON.stringify({
          studentEmail: stuEmail,
          cohortYear: "2026-2027",
          department: "IT Management",
        }),
      })
    );
    expect(enrollRes.status).toBe(201);

    const uniAnalyticsRes = await getUniversityAnalytics(
      new Request("http://localhost:3000/api/university/analytics", {
        headers: { cookie: uniCookie },
      })
    );
    expect(uniAnalyticsRes.status).toBe(200);
    const uniAnalyticsBody = (await uniAnalyticsRes.json()) as {
      enrolledStudents: number;
      university: { slug: string };
    };
    expect(uniAnalyticsBody.university.slug).toBe(uniSlug);
    expect(uniAnalyticsBody.enrolledStudents).toBe(1);

    // 3. Mentor Payout Ledger (BE-1103)
    const mentorEmail = `b11-mentor-${randomUUID()}@test.tn`;
    const mentorUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.6",
        },
        body: JSON.stringify({
          name: "Hedi Mentor",
          email: mentorEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const mentorData = (await mentorUp.json()) as { user: { id: string } };
    createdUserIds.push(mentorData.user.id);
    await db
      .update(users)
      .set({ role: "mentor" })
      .where(eq(users.id, mentorData.user.id));

    const mentorIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.11.7",
        },
        body: JSON.stringify({
          email: mentorEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const mentorCookie = mentorIn.headers.get("set-cookie")!.split(";")[0];

    const [reactSkill] = await db
      .select()
      .from(skills)
      .where(eq(skills.slug, "react-ts"))
      .limit(1);
    const [pendingReview] = await db
      .insert(mentorReviews)
      .values({
        studentUserId: stuData.user.id,
        skillId: reactSkill.id,
        projectTitle: "Portfolio App",
        projectUrl: "https://github.com/example/portfolio",
        status: "pending",
      })
      .returning();

    const approveRes = await submitMentorReview(
      new Request(`http://localhost:3000/api/mentor/reviews/${pendingReview.id}`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: mentorCookie },
        body: JSON.stringify({
          decision: "approved",
          awardedLevel: 4,
          mentorFeedback: "Great architecture and clean code structure.",
        }),
      }),
      { params: Promise.resolve({ id: pendingReview.id }) }
    );
    expect(approveRes.status).toBe(200);

    const earningsBefore = await getMentorEarnings(
      new Request("http://localhost:3000/api/mentor/earnings", {
        headers: { cookie: mentorCookie },
      })
    );
    const beforeBody = (await earningsBefore.json()) as {
      pendingMillimes: number;
      paidMillimes: number;
      entries: Array<{ id: string }>;
    };
    expect(beforeBody.pendingMillimes).toBe(15_000);
    expect(beforeBody.paidMillimes).toBe(0);

    const payoutsRes = await getAdminPayouts(
      new Request("http://localhost:3000/api/admin/mentor-payouts", {
        headers: { cookie: adminCookie },
      })
    );
    expect(payoutsRes.status).toBe(200);

    const settleRes = await settleAdminPayout(
      new Request("http://localhost:3000/api/admin/mentor-payouts", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          payoutId: beforeBody.entries[0].id,
          status: "paid",
        }),
      })
    );
    expect(settleRes.status).toBe(200);

    const earningsAfter = await getMentorEarnings(
      new Request("http://localhost:3000/api/mentor/earnings", {
        headers: { cookie: mentorCookie },
      })
    );
    const afterBody = (await earningsAfter.json()) as {
      pendingMillimes: number;
      paidMillimes: number;
    };
    expect(afterBody.pendingMillimes).toBe(0);
    expect(afterBody.paidMillimes).toBe(15_000);
  });
});
