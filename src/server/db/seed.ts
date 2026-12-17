import "dotenv/config";
import { pathToFileURL } from "node:url";
import { eq } from "drizzle-orm";
import { closeDb, getDb } from "./index";
import {
  aiPrompts,
  companyProfiles,
  courses,
  fields,
  internshipSkills,
  internships,
  jobBackups,
  jobSkills,
  jobs,
  questTasks,
  quests,
  skills,
  users,
} from "./schema";
import {
  SEED_AI_PROMPTS,
  SEED_COMPANIES_AND_INTERNSHIPS,
  SEED_COURSES,
  SEED_DEMO_QUESTS,
  SEED_FIELDS,
  SEED_JOBS,
  SEED_SKILLS,
} from "./seed-data";

/**
 * Populates PostgreSQL with idempotent starter data for IT, Management, and Economics.
 */
export async function runSeed(): Promise<{
  fields: number;
  skills: number;
  jobs: number;
  courses: number;
  quests: number;
  internships: number;
}> {
  const db = getDb();

  // 1. Fields
  const fieldIdBySlug = new Map<string, string>();
  for (const field of SEED_FIELDS) {
    const [row] = await db
      .insert(fields)
      .values(field)
      .onConflictDoUpdate({
        target: fields.slug,
        set: {
          nameFr: field.nameFr,
          nameEn: field.nameEn,
          nameAr: field.nameAr,
          descriptionFr: field.descriptionFr,
          descriptionEn: field.descriptionEn,
          descriptionAr: field.descriptionAr,
          isActive: field.isActive,
          sortOrder: field.sortOrder,
          updatedAt: new Date(),
        },
      })
      .returning({ id: fields.id, slug: fields.slug });
    fieldIdBySlug.set(row.slug, row.id);
  }

  // 2. Skills
  const skillIdBySlug = new Map<string, string>();
  for (const skill of SEED_SKILLS) {
    const [row] = await db
      .insert(skills)
      .values(skill)
      .onConflictDoUpdate({
        target: skills.slug,
        set: {
          category: skill.category,
          nameFr: skill.nameFr,
          nameEn: skill.nameEn,
          nameAr: skill.nameAr,
          descriptionFr: skill.descriptionFr,
          descriptionEn: skill.descriptionEn,
          descriptionAr: skill.descriptionAr,
          updatedAt: new Date(),
        },
      })
      .returning({ id: skills.id, slug: skills.slug });
    skillIdBySlug.set(row.slug, row.id);
  }

  // 3. Jobs + job_skills
  const jobIdBySlug = new Map<string, string>();
  for (const job of SEED_JOBS) {
    const fieldId = fieldIdBySlug.get(job.fieldSlug);
    if (!fieldId) {
      throw new Error(`Missing field for slug: ${job.fieldSlug}`);
    }

    const [row] = await db
      .insert(jobs)
      .values({
        fieldId,
        slug: job.slug,
        titleFr: job.titleFr,
        titleEn: job.titleEn,
        titleAr: job.titleAr,
        summaryFr: job.summaryFr,
        summaryEn: job.summaryEn,
        summaryAr: job.summaryAr,
        dailyTasks: job.dailyTasks,
        salaryMinTnd: job.salaryMinTnd,
        salaryMaxTnd: job.salaryMaxTnd,
        demandScore: job.demandScore,
        workMode: job.workMode,
        difficulty: job.difficulty,
      })
      .onConflictDoUpdate({
        target: jobs.slug,
        set: {
          fieldId,
          titleFr: job.titleFr,
          titleEn: job.titleEn,
          titleAr: job.titleAr,
          summaryFr: job.summaryFr,
          summaryEn: job.summaryEn,
          summaryAr: job.summaryAr,
          dailyTasks: job.dailyTasks,
          salaryMinTnd: job.salaryMinTnd,
          salaryMaxTnd: job.salaryMaxTnd,
          demandScore: job.demandScore,
          workMode: job.workMode,
          difficulty: job.difficulty,
          updatedAt: new Date(),
        },
      })
      .returning({ id: jobs.id, slug: jobs.slug });
    jobIdBySlug.set(row.slug, row.id);

    for (const reqSkill of job.skills) {
      const skillId = skillIdBySlug.get(reqSkill.slug);
      if (!skillId) {
        throw new Error(`Missing skill for slug: ${reqSkill.slug}`);
      }
      await db
        .insert(jobSkills)
        .values({
          jobId: row.id,
          skillId,
          requiredLevel: reqSkill.requiredLevel,
          weight: reqSkill.weight,
          isCore: reqSkill.isCore,
        })
        .onConflictDoUpdate({
          target: [jobSkills.jobId, jobSkills.skillId],
          set: {
            requiredLevel: reqSkill.requiredLevel,
            weight: reqSkill.weight,
            isCore: reqSkill.isCore,
          },
        });
    }
  }

  // 4. Backup jobs (requires all job IDs created first)
  for (const job of SEED_JOBS) {
    const jobId = jobIdBySlug.get(job.slug)!;
    for (let idx = 0; idx < job.backups.length; idx++) {
      const backup = job.backups[idx];
      const backupJobId = jobIdBySlug.get(backup.slug);
      if (!backupJobId) continue;

      await db
        .insert(jobBackups)
        .values({
          jobId,
          backupJobId,
          reasonFr: backup.reasonFr,
          reasonEn: backup.reasonEn,
          reasonAr: backup.reasonAr,
          sortOrder: idx + 1,
        })
        .onConflictDoUpdate({
          target: [jobBackups.jobId, jobBackups.backupJobId],
          set: {
            reasonFr: backup.reasonFr,
            reasonEn: backup.reasonEn,
            reasonAr: backup.reasonAr,
            sortOrder: idx + 1,
          },
        });
    }
  }

  // 5. Curated courses (idempotent per skillId, updating metadata + freeCodeCamp embeds)
  for (const course of SEED_COURSES) {
    const skillId = skillIdBySlug.get(course.skillSlug);
    if (!skillId) continue;

    const existing = await db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.skillId, skillId))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(courses).values({
        skillId,
        title: course.title,
        provider: course.provider,
        url: course.url,
        sourceType: course.sourceType ?? "manual",
        embedUrl: course.embedUrl ?? null,
        format: course.format,
        durationWeeks: course.durationWeeks,
        isFree: course.isFree,
        priceTnd: course.priceTnd,
        language: course.language,
      });
    } else {
      await db
        .update(courses)
        .set({
          title: course.title,
          provider: course.provider,
          url: course.url,
          sourceType: course.sourceType ?? "manual",
          embedUrl: course.embedUrl ?? null,
          format: course.format,
          durationWeeks: course.durationWeeks,
          isFree: course.isFree,
          priceTnd: course.priceTnd,
          language: course.language,
        })
        .where(eq(courses.id, existing[0]!.id));
    }
  }

  // 6. Demo quests & practical tasks
  for (const quest of SEED_DEMO_QUESTS) {
    const fieldId = fieldIdBySlug.get(quest.fieldSlug)!;
    const skillId = skillIdBySlug.get(quest.skillSlug)!;

    const [questRow] = await db
      .insert(quests)
      .values({
        fieldId,
        skillId,
        slug: quest.slug,
        titleFr: quest.titleFr,
        titleEn: quest.titleEn,
        titleAr: quest.titleAr,
        targetLevel: quest.targetLevel,
        xpReward: quest.xpReward,
        estimatedMinutes: quest.estimatedMinutes,
        isDemo: quest.isDemo,
      })
      .onConflictDoUpdate({
        target: quests.slug,
        set: {
          titleFr: quest.titleFr,
          titleEn: quest.titleEn,
          titleAr: quest.titleAr,
          targetLevel: quest.targetLevel,
          xpReward: quest.xpReward,
          estimatedMinutes: quest.estimatedMinutes,
          isDemo: quest.isDemo,
          updatedAt: new Date(),
        },
      })
      .returning({ id: quests.id });

    await db.delete(questTasks).where(eq(questTasks.questId, questRow.id));
    await db.insert(questTasks).values(
      quest.tasks.map((task, idx) => ({
        questId: questRow.id,
        taskType: task.taskType,
        promptFr: task.promptFr,
        promptEn: task.promptEn,
        promptAr: task.promptAr,
        payload: task.payload,
        rubric: task.rubric,
        timeLimitSeconds: task.timeLimitSeconds,
        maxScore: task.maxScore,
        sortOrder: idx + 1,
      }))
    );
  }

  // 7. Partner companies & sample internships
  let internshipCount = 0;
  for (const entry of SEED_COMPANIES_AND_INTERNSHIPS) {
    await db
      .insert(users)
      .values({
        id: entry.company.userId,
        name: entry.company.name,
        email: entry.company.email,
        emailVerified: true,
        role: "company",
        preferredLocale: "fr",
      })
      .onConflictDoNothing();

    const [companyRow] = await db
      .insert(companyProfiles)
      .values({
        userId: entry.company.userId,
        companyName: entry.company.name,
        slug: entry.company.slug,
        industry: entry.company.industry,
        city: entry.company.city,
        website: entry.company.website,
        isVerifiedPartner: entry.company.isVerifiedPartner,
      })
      .onConflictDoUpdate({
        target: companyProfiles.slug,
        set: {
          companyName: entry.company.name,
          industry: entry.company.industry,
          city: entry.company.city,
          website: entry.company.website,
          isVerifiedPartner: entry.company.isVerifiedPartner,
          updatedAt: new Date(),
        },
      })
      .returning({ id: companyProfiles.id });

    for (const offer of entry.internships) {
      const fieldId = fieldIdBySlug.get(offer.fieldSlug)!;
      const existingOffer = await db
        .select({ id: internships.id })
        .from(internships)
        .where(eq(internships.title, offer.title))
        .limit(1);

      let internshipId: string;
      if (existingOffer.length === 0) {
        const [created] = await db
          .insert(internships)
          .values({
            companyId: companyRow.id,
            fieldId,
            title: offer.title,
            description: offer.description,
            city: offer.city,
            workMode: offer.workMode,
            durationMonths: offer.durationMonths,
            isPaid: offer.isPaid,
            stipendTnd: offer.stipendTnd,
            isSponsored: offer.isSponsored,
            minReadinessPct: offer.minReadinessPct,
            latitude: offer.latitude,
            longitude: offer.longitude,
          })
          .returning({ id: internships.id });
        internshipId = created.id;
      } else {
        internshipId = existingOffer[0].id;
      }
      internshipCount++;

      for (const reqSkill of offer.skills) {
        const skillId = skillIdBySlug.get(reqSkill.slug);
        if (!skillId) continue;

        await db
          .insert(internshipSkills)
          .values({
            internshipId,
            skillId,
            requiredLevel: reqSkill.requiredLevel,
            weight: reqSkill.weight,
          })
          .onConflictDoUpdate({
            target: [internshipSkills.internshipId, internshipSkills.skillId],
            set: {
              requiredLevel: reqSkill.requiredLevel,
              weight: reqSkill.weight,
            },
          });
      }
    }
  }

  // 8. AI Prompts
  for (const prompt of SEED_AI_PROMPTS) {
    await db
      .insert(aiPrompts)
      .values(prompt)
      .onConflictDoUpdate({
        target: aiPrompts.key,
        set: {
          version: prompt.version,
          systemPrompt: prompt.systemPrompt,
          rubricSchema: prompt.rubricSchema,
          updatedAt: new Date(),
        },
      });
  }

  return {
    fields: SEED_FIELDS.length,
    skills: SEED_SKILLS.length,
    jobs: SEED_JOBS.length,
    courses: SEED_COURSES.length,
    quests: SEED_DEMO_QUESTS.length,
    internships: internshipCount,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runSeed()
    .then((summary) => {
      console.log("Seed completed:", summary);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
