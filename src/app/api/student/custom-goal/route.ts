import { randomUUID } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields, jobSkills, jobs, skills, studentProfiles } from "@/server/db/schema";
import {
  AppError,
  PaymentRequiredError,
  handleApiError,
} from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { getStudentEntitlements } from "@/server/services/entitlements";

const customGoalInputSchema = z.object({
  fieldSlug: z.enum(["it", "management", "economics"]),
  customTitle: z.string().trim().min(3).max(90),
  customContext: z.string().trim().max(300).optional(),
  locale: z.enum(["fr", "ar", "en"]).optional(),
});

const aiCustomJobSchema = z.object({
  titleFr: z.string().min(3).max(100),
  titleEn: z.string().min(3).max(100),
  titleAr: z.string().min(3).max(100),
  summaryFr: z.string().min(10).max(260),
  summaryEn: z.string().min(10).max(260),
  summaryAr: z.string().min(10).max(260),
  dailyTasksFr: z.array(z.string().min(4).max(120)).min(3).max(4),
  dailyTasksEn: z.array(z.string().min(4).max(120)).min(3).max(4),
  dailyTasksAr: z.array(z.string().min(4).max(120)).min(3).max(4),
  salaryMinTnd: z.number().int().min(800).max(5000),
  salaryMaxTnd: z.number().int().min(1200).max(9000),
  workMode: z.enum(["onsite", "hybrid", "remote"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  selectedSkills: z
    .array(
      z.object({
        slug: z.string().min(2),
        requiredLevel: z.number().int().min(2).max(4),
        weight: z.number().int().min(5).max(10),
        isCore: z.boolean(),
      })
    )
    .min(5)
    .max(8),
});

const DEFAULT_FIELD_SKILLS: Record<
  "it" | "management" | "economics",
  Array<{ slug: string; requiredLevel: number; weight: number; isCore: boolean }>
> = {
  it: [
    { slug: "html-css-js", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "react-ts", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "nextjs-backend", requiredLevel: 3, weight: 8, isCore: true },
    { slug: "sql-data", requiredLevel: 3, weight: 7, isCore: true },
    { slug: "git-workflow", requiredLevel: 3, weight: 7, isCore: true },
    { slug: "problem-solving", requiredLevel: 4, weight: 8, isCore: true },
    { slug: "en-comm", requiredLevel: 3, weight: 6, isCore: false },
  ],
  management: [
    { slug: "project-management", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "kpi-analytics", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "excel-modeling", requiredLevel: 3, weight: 8, isCore: true },
    { slug: "business-strategy", requiredLevel: 3, weight: 8, isCore: true },
    { slug: "communication-present", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "problem-solving", requiredLevel: 4, weight: 8, isCore: true },
    { slug: "fr-comm", requiredLevel: 4, weight: 7, isCore: true },
  ],
  economics: [
    { slug: "financial-analysis", requiredLevel: 4, weight: 10, isCore: true },
    { slug: "excel-modeling", requiredLevel: 4, weight: 9, isCore: true },
    { slug: "micro-macro-econ", requiredLevel: 3, weight: 8, isCore: true },
    { slug: "econometrics", requiredLevel: 3, weight: 7, isCore: true },
    { slug: "power-bi", requiredLevel: 3, weight: 7, isCore: false },
    { slug: "problem-solving", requiredLevel: 4, weight: 8, isCore: true },
    { slug: "fr-comm", requiredLevel: 4, weight: 7, isCore: true },
  ],
};

function slugifyTitle(text: string): string {
  const cleaned = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return cleaned || "dream-role";
}

/**
 * Generates and stores a student-defined custom Dream Job (powered by Gemini + grounded platform skills).
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const bodyRaw = await request.json().catch(() => ({}));
    const { fieldSlug, customTitle, customContext, locale: rawBodyLocale } =
      customGoalInputSchema.parse(bodyRaw);
    const locale = parseLocale(
      rawBodyLocale ?? new URL(request.url).searchParams.get("locale")
    );

    const db = getDb();
    const [fieldRow] = await db
      .select()
      .from(fields)
      .where(eq(fields.slug, fieldSlug))
      .limit(1);

    if (!fieldRow || !fieldRow.isActive) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${fieldSlug}' was not found`);
    }

    const [entitlements, existingProfileRows, allSkillRows] = await Promise.all([
      getStudentEntitlements(user.id),
      db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
      db.select().from(skills),
    ]);

    const existingProfile = existingProfileRows[0];
    if (
      entitlements.maxDreamJobs === 1 &&
      existingProfile?.onboardingCompleted &&
      existingProfile?.dreamJobId
    ) {
      throw new PaymentRequiredError(
        "Free plan includes 1 Dream Job after onboarding. Upgrade to Annual or Multi-year to switch to unlimited roles.",
        {
          requiredFeature: "unlimitedDreamJobs",
          currentPlan: entitlements.planTier,
        }
      );
    }

    const skillBySlug = new Map(allSkillRows.map((s) => [s.slug, s]));
    const allowedCatalog = allSkillRows.map((s) => ({
      slug: s.slug,
      nameEn: s.nameEn,
      category: s.category,
    }));

    const aiPlan = await generateStructuredJson({
      system: [
        "You are an expert Tunisian and global career architect on PathStudent.",
        "Convert a student's custom Dream Job title into a realistic career blueprint grounded strictly in our canonical skill slugs.",
        "Only select slugs that appear verbatim in allowedSkills. Include 5 to 7 skills.",
        "Ensure Tunisian market TND monthly junior salary range is realistic (e.g. 1100-2800 TND).",
      ].join(" "),
      prompt: JSON.stringify({
        fieldSlug,
        customTitle,
        customContext: customContext ?? "",
        allowedSkills: allowedCatalog,
      }),
      schema: aiCustomJobSchema,
    });

    const slug = `custom-${slugifyTitle(customTitle)}-${randomUUID().slice(0, 6)}`;

    const titleFr = aiPlan?.titleFr ?? customTitle;
    const titleEn = aiPlan?.titleEn ?? customTitle;
    const titleAr = aiPlan?.titleAr ?? customTitle;

    const summaryFr =
      aiPlan?.summaryFr ??
      `Parcours personnalisé vers le métier de ${customTitle} dans le domaine ${fieldRow.nameFr}.`;
    const summaryEn =
      aiPlan?.summaryEn ??
      `Personalized career track toward ${customTitle} within ${fieldRow.nameEn}.`;
    const summaryAr =
      aiPlan?.summaryAr ??
      `مسار مهني مخصص نحو وظيفة ${customTitle} في مجال ${fieldRow.nameAr}.`;

    const dailyTasks = {
      fr: aiPlan?.dailyTasksFr ?? [
        `Structurer les livrables clés de ${customTitle}`,
        "Analyser les données et KPI métier du projet",
        "Présenter l'avancement et collaborer avec l'équipe",
      ],
      en: aiPlan?.dailyTasksEn ?? [
        `Deliver core milestones expected of a ${customTitle}`,
        "Analyze metrics and solve production edge cases",
        "Collaborate across stakeholders in FR & EN",
      ],
      ar: aiPlan?.dailyTasksAr ?? [
        `تنفيذ المهام الأساسية لدور ${customTitle}`,
        "تحليل البيانات وحل المشكلات العملية",
        "التواصل والتنسيق مع فريق العمل",
      ],
    };

    const rawSkillSelections = (aiPlan?.selectedSkills ?? DEFAULT_FIELD_SKILLS[fieldSlug]).filter(
      (item) => skillBySlug.has(item.slug)
    );
    const dedupedSkills = Array.from(
      new Map(rawSkillSelections.map((item) => [item.slug, item])).values()
    );
    const finalSkills =
      dedupedSkills.length >= 4 ? dedupedSkills : DEFAULT_FIELD_SKILLS[fieldSlug];

    const salaryMinTnd = aiPlan?.salaryMinTnd ?? 1300;
    const salaryMaxTnd = Math.max(salaryMinTnd + 400, aiPlan?.salaryMaxTnd ?? 2500);

    const createdJob = await db.transaction(async (tx) => {
      const [insertedJob] = await tx
        .insert(jobs)
        .values({
          fieldId: fieldRow.id,
          slug,
          titleFr,
          titleEn,
          titleAr,
          summaryFr,
          summaryEn,
          summaryAr,
          dailyTasks,
          salaryMinTnd,
          salaryMaxTnd,
          demandScore: 86,
          workMode: aiPlan?.workMode ?? "hybrid",
          difficulty: aiPlan?.difficulty ?? "intermediate",
          countryFocus: "TN",
          isActive: true,
        })
        .returning();

      for (const s of finalSkills) {
        const skillRow = skillBySlug.get(s.slug);
        if (!skillRow) continue;
        await tx.insert(jobSkills).values({
          jobId: insertedJob.id,
          skillId: skillRow.id,
          requiredLevel: s.requiredLevel,
          weight: s.weight,
          isCore: s.isCore,
        });
      }

      await tx
        .insert(studentProfiles)
        .values({
          userId: user.id,
          fieldId: fieldRow.id,
          dreamJobId: insertedJob.id,
          onboardingCompleted: existingProfile?.onboardingCompleted ?? false,
        })
        .onConflictDoUpdate({
          target: studentProfiles.userId,
          set: {
            fieldId: fieldRow.id,
            dreamJobId: insertedJob.id,
            updatedAt: new Date(),
          },
        });

      return insertedJob;
    });

    const loadedSkills = await db
      .select({
        id: skills.id,
        slug: skills.slug,
        nameFr: skills.nameFr,
        nameEn: skills.nameEn,
        nameAr: skills.nameAr,
        descriptionFr: skills.descriptionFr,
        descriptionEn: skills.descriptionEn,
        descriptionAr: skills.descriptionAr,
        requiredLevel: jobSkills.requiredLevel,
        weight: jobSkills.weight,
        isCore: jobSkills.isCore,
      })
      .from(jobSkills)
      .innerJoin(skills, eq(jobSkills.skillId, skills.id))
      .where(eq(jobSkills.jobId, createdJob.id))
      .orderBy(desc(jobSkills.weight));

    return NextResponse.json(
      {
        locale,
        poweredBy: aiPlan ? "gemini" : "structured_fallback",
        job: {
          id: createdJob.id,
          slug: createdJob.slug,
          title: pickLocalized(createdJob, "title", locale),
          summary: pickLocalized(createdJob, "summary", locale),
          dailyTasks: createdJob.dailyTasks[locale] ?? createdJob.dailyTasks.en,
          salaryMinTnd: createdJob.salaryMinTnd,
          salaryMaxTnd: createdJob.salaryMaxTnd,
          demandScore: createdJob.demandScore,
          workMode: createdJob.workMode,
          difficulty: createdJob.difficulty,
          fieldSlug: fieldRow.slug,
          skills: loadedSkills.map((sk) => ({
            id: sk.id,
            slug: sk.slug,
            name: pickLocalized(sk, "name", locale),
            description: pickLocalized(sk, "description", locale),
            requiredLevel: sk.requiredLevel,
            weight: sk.weight,
            isCore: sk.isCore,
          })),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
