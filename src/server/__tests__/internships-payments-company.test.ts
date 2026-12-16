import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { PATCH as updateAppStage } from "@/app/api/company/applications/[id]/stage/route";
import { GET as listCandidates } from "@/app/api/company/candidates/route";
import { POST as extractSkills } from "@/app/api/company/offers/extract-skills/route";
import {
  GET as listCompanyOffers,
  POST as createCompanyOffer,
} from "@/app/api/company/offers/route";
import { PUT as upsertCompanyProfile } from "@/app/api/company/profile/route";
import { POST as applyInternship } from "@/app/api/internships/[id]/apply/route";
import { GET as browseInternships } from "@/app/api/internships/route";
import { POST as checkout } from "@/app/api/payments/checkout/route";
import { POST as paymentWebhook } from "@/app/api/payments/webhook/[provider]/route";
import { GET as getStudentApplications } from "@/app/api/student/applications/route";
import { POST as setGoal } from "@/app/api/student/goal/route";
import { PATCH as patchOnboarding } from "@/app/api/student/onboarding/route";
import { closeDb, getDb } from "@/server/db";
import {
  companyProfiles,
  jobSkills,
  jobs,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { closeRedis } from "@/server/redis";

describe("Phase B5: Internships, TND Payments & Company ATS", () => {
  const createdUserIds: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("handles free browsing, TND checkout/webhook, company offer, 1-click apply & hire invoice (BE-501..505)", async () => {
    const db = getDb();

    // 1. Visitor browses internships freely (BE-501)
    const visitorBrowse = await browseInternships(
      new Request("http://localhost:3000/api/internships?field=it&locale=en")
    );
    expect(visitorBrowse.status).toBe(200);
    const visitorBody = (await visitorBrowse.json()) as {
      freeBrowse: boolean;
      internships: Array<{ id: string; blockReason: string }>;
    };
    expect(visitorBody.freeBrowse).toBe(true);
    expect(visitorBody.internships.length).toBeGreaterThanOrEqual(1);
    expect(visitorBody.internships[0].blockReason).toBe("sign_in_required");

    // 2. Create Student & Company users
    const studentEmail = `b5-student-${randomUUID()}@test.tn`;
    const studentSignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Rania B5",
          email: studentEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const studentData = (await studentSignUp.json()) as { user: { id: string } };
    createdUserIds.push(studentData.user.id);
    const studentCookie = studentSignUp.headers.get("set-cookie")!.split(";")[0];

    const companyEmail = `b5-company-${randomUUID()}@test.tn`;
    const companySignUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Carthage Tech HR",
          email: companyEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const companyData = (await companySignUp.json()) as { user: { id: string } };
    createdUserIds.push(companyData.user.id);
    // Promote test user to company role (admin/onboarding promotion)
    await db
      .update(users)
      .set({ role: "company" })
      .where(eq(users.id, companyData.user.id));
    const companySignIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: companyEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const companyCookie = companySignIn.headers.get("set-cookie")!.split(";")[0];

    // 3. Company sets profile, maps JD -> skills, and posts offer (BE-504)
    const profileRes = await upsertCompanyProfile(
      new Request("http://localhost:3000/api/company/profile", {
        method: "PUT",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          companyName: "Carthage Tech",
          slug: `carthage-tech-${randomUUID().slice(0, 6)}`,
          industry: "Software",
          city: "Tunis",
        }),
      })
    );
    expect(profileRes.status).toBe(200);

    const extractRes = await extractSkills(
      new Request("http://localhost:3000/api/company/offers/extract-skills", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          description:
            "PFE Frontend Developer using React, TypeScript, HTML, CSS, Git and French client communication.",
        }),
      })
    );
    expect(extractRes.status).toBe(200);
    const extracted = (await extractRes.json()) as {
      suggestedFieldSlug: string;
      mappedSkills: Array<{ slug: string }>;
    };
    expect(extracted.suggestedFieldSlug).toBe("it");
    expect(extracted.mappedSkills.some((s) => s.slug === "react-ts")).toBe(true);

    const offerRes = await createCompanyOffer(
      new Request("http://localhost:3000/api/company/offers", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: companyCookie },
        body: JSON.stringify({
          fieldSlug: "it",
          title: "PFE React / TypeScript Engineer",
          description: "Build customer dashboards with React, TypeScript, and Git.",
          city: "Tunis",
          workMode: "hybrid",
          durationMonths: 5,
          isPaid: true,
          stipendTnd: 750,
          minReadinessPct: 70,
          skills: [
            { slug: "react-ts", requiredLevel: 3, weight: 10 },
            { slug: "git-workflow", requiredLevel: 3, weight: 6 },
          ],
        }),
      })
    );
    expect(offerRes.status).toBe(201);
    const offerBody = (await offerRes.json()) as { offer: { id: string } };

    // 4. Student sets onboarding + Dream Job, tests readiness gate (< 70% blocked)
    await patchOnboarding(
      new Request("http://localhost:3000/api/student/onboarding", {
        method: "PATCH",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          city: "Tunis",
          academicLevel: "l3",
          fieldSlug: "it",
        }),
      })
    );
    await setGoal(
      new Request("http://localhost:3000/api/student/goal", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({ jobSlug: "frontend-developer" }),
      })
    );

    const blockedLowReadiness = await applyInternship(
      new Request(`http://localhost:3000/api/internships/${offerBody.offer.id}/apply`, {
        method: "POST",
        headers: { cookie: studentCookie },
      }),
      { params: Promise.resolve({ id: offerBody.offer.id }) }
    );
    expect(blockedLowReadiness.status).toBe(403);

    // Give student assessed skill levels >= 70% readiness for frontend-developer
    const [frontendJob] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.slug, "frontend-developer"))
      .limit(1);
    const reqSkills = await db
      .select()
      .from(jobSkills)
      .where(eq(jobSkills.jobId, frontendJob.id));
    await db.insert(userSkillScores).values(
      reqSkills.map((rs) => ({
        userId: studentData.user.id,
        skillId: rs.skillId,
        achievedLevel: rs.requiredLevel,
        scorePct: 85,
        verificationStatus: "ai_assessed" as const,
      }))
    );

    // Still on Free plan -> 402 PaymentRequiredError when applying
    const blockedFreePlan = await applyInternship(
      new Request(`http://localhost:3000/api/internships/${offerBody.offer.id}/apply`, {
        method: "POST",
        headers: { cookie: studentCookie },
      }),
      { params: Promise.resolve({ id: offerBody.offer.id }) }
    );
    expect(blockedFreePlan.status).toBe(402);

    // 5. Student pays for pfe_prep_pack via Konnect TND checkout + idempotent webhook (BE-503)
    const checkoutRes = await checkout(
      new Request("http://localhost:3000/api/payments/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: studentCookie },
        body: JSON.stringify({
          productCode: "pfe_prep_pack",
          provider: "konnect",
          idempotencyKey: `idem-${randomUUID()}`,
        }),
      })
    );
    expect(checkoutRes.status).toBe(201);
    const checkoutBody = (await checkoutRes.json()) as {
      externalRef: string;
      amountMillimes: number;
    };
    expect(checkoutBody.amountMillimes).toBe(19_000);

    const webhookRes = await paymentWebhook(
      new Request("http://localhost:3000/api/payments/webhook/konnect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          externalRef: checkoutBody.externalRef,
          status: "completed",
        }),
      }),
      { params: Promise.resolve({ provider: "konnect" }) }
    );
    expect(webhookRes.status).toBe(200);
    const webhookBody = (await webhookRes.json()) as {
      alreadyProcessed: boolean;
    };
    expect(webhookBody.alreadyProcessed).toBe(false);

    // Replay webhook -> idempotent
    const replayRes = await paymentWebhook(
      new Request("http://localhost:3000/api/payments/webhook/konnect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          externalRef: checkoutBody.externalRef,
          status: "completed",
        }),
      }),
      { params: Promise.resolve({ provider: "konnect" }) }
    );
    const replayBody = (await replayRes.json()) as { alreadyProcessed: boolean };
    expect(replayBody.alreadyProcessed).toBe(true);

    // 6. Now student applies 1-click cleanly (BE-502)
    const applyRes = await applyInternship(
      new Request(`http://localhost:3000/api/internships/${offerBody.offer.id}/apply`, {
        method: "POST",
        headers: { cookie: studentCookie },
      }),
      { params: Promise.resolve({ id: offerBody.offer.id }) }
    );
    expect(applyRes.status).toBe(201);
    const applyBody = (await applyRes.json()) as {
      application: { id: string; matchScorePct: number };
    };
    expect(applyBody.application.matchScorePct).toBe(100);

    const myAppsRes = await getStudentApplications(
      new Request("http://localhost:3000/api/student/applications", {
        headers: { cookie: studentCookie },
      })
    );
    expect(myAppsRes.status).toBe(200);

    // 7. Company lists offers, filters candidates, moves stage -> hired -> creates invoice (BE-505)
    const offersListRes = await listCompanyOffers(
      new Request("http://localhost:3000/api/company/offers", {
        headers: { cookie: companyCookie },
      })
    );
    expect(offersListRes.status).toBe(200);

    const candidatesRes = await listCandidates(
      new Request(
        "http://localhost:3000/api/company/candidates?minReadiness=70&city=Tunis&skill=react-ts",
        { headers: { cookie: companyCookie } }
      )
    );
    expect(candidatesRes.status).toBe(200);
    const candidatesBody = (await candidatesRes.json()) as {
      candidates: Array<{ userId: string; readinessPct: number }>;
    };
    expect(
      candidatesBody.candidates.some((c) => c.userId === studentData.user.id)
    ).toBe(true);

    const hireRes = await updateAppStage(
      new Request(
        `http://localhost:3000/api/company/applications/${applyBody.application.id}/stage`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json", cookie: companyCookie },
          body: JSON.stringify({ stage: "hired" }),
        }
      ),
      { params: Promise.resolve({ id: applyBody.application.id }) }
    );
    expect(hireRes.status).toBe(200);
    const hireBody = (await hireRes.json()) as {
      application: { stage: string };
      placementInvoice: { amountMillimes: number; status: string } | null;
      successStoryReady: boolean;
    };
    expect(hireBody.application.stage).toBe("hired");
    expect(hireBody.placementInvoice?.amountMillimes).toBe(250_000);
    expect(hireBody.placementInvoice?.status).toBe("issued");
    expect(hireBody.successStoryReady).toBe(true);

    // Clean up test company profile explicitly
    await db
      .delete(companyProfiles)
      .where(eq(companyProfiles.userId, companyData.user.id));
  });
});
