import { count, desc, eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  companyProfiles,
  fields,
  internshipSkills,
  internships,
  skills,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const createOfferSchema = z.object({
  fieldSlug: z.string().trim().min(1),
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(20).max(5000),
  city: z.string().trim().min(2).max(80),
  workMode: z.enum(["onsite", "hybrid", "remote"]).default("hybrid"),
  durationMonths: z.number().int().min(1).max(12).default(4),
  isPaid: z.boolean().default(true),
  stipendTnd: z.number().int().min(0).max(10000).optional(),
  minReadinessPct: z.number().int().min(0).max(100).default(70),
  skills: z
    .array(
      z.object({
        slug: z.string().trim().min(1),
        requiredLevel: z.number().int().min(1).max(5).default(3),
        weight: z.number().int().min(1).max(10).default(5),
      })
    )
    .min(1)
    .max(15),
});

/**
 * Lists all offers owned by the authenticated company with applicant counts.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["company"], request.headers);
    const db = getDb();

    const [company] = await db
      .select()
      .from(companyProfiles)
      .where(eq(companyProfiles.userId, user.id))
      .limit(1);

    if (!company) {
      return NextResponse.json({ offers: [] });
    }

    const rows = await db
      .select({
        id: internships.id,
        title: internships.title,
        city: internships.city,
        workMode: internships.workMode,
        durationMonths: internships.durationMonths,
        isPaid: internships.isPaid,
        stipendTnd: internships.stipendTnd,
        isSponsored: internships.isSponsored,
        isActive: internships.isActive,
        createdAt: internships.createdAt,
        applicantsCount: count(applications.id),
      })
      .from(internships)
      .leftJoin(applications, eq(applications.internshipId, internships.id))
      .where(eq(internships.companyId, company.id))
      .groupBy(internships.id)
      .orderBy(desc(internships.createdAt));

    return NextResponse.json({
      offers: rows.map((r) => ({
        ...r,
        applicantsCount: Number(r.applicantsCount),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates a new company internship/job offer linked to catalog skills.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["company"], request.headers);
    const body = createOfferSchema.parse(await request.json());
    const db = getDb();

    const [company] = await db
      .select()
      .from(companyProfiles)
      .where(eq(companyProfiles.userId, user.id))
      .limit(1);

    if (!company) {
      throw new AppError(
        400,
        "COMPANY_PROFILE_REQUIRED",
        "Complete your company profile before posting an offer"
      );
    }

    const [fieldRow] = await db
      .select()
      .from(fields)
      .where(eq(fields.slug, body.fieldSlug))
      .limit(1);

    if (!fieldRow) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${body.fieldSlug}' not found`);
    }

    const skillSlugs = body.skills.map((s) => s.slug);
    const catalogSkills = await db
      .select({ id: skills.id, slug: skills.slug })
      .from(skills)
      .where(inArray(skills.slug, skillSlugs));

    const skillIdBySlug = new Map(catalogSkills.map((s) => [s.slug, s.id]));
    const missing = skillSlugs.filter((slug) => !skillIdBySlug.has(slug));
    if (missing.length > 0) {
      throw new AppError(
        400,
        "UNKNOWN_SKILLS",
        `Unknown skill slugs: ${missing.join(", ")}`
      );
    }

    const offer = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(internships)
        .values({
          companyId: company.id,
          fieldId: fieldRow.id,
          title: body.title,
          description: body.description,
          city: body.city,
          workMode: body.workMode,
          durationMonths: body.durationMonths,
          isPaid: body.isPaid,
          stipendTnd: body.stipendTnd ?? null,
          minReadinessPct: body.minReadinessPct,
        })
        .returning();

      await tx.insert(internshipSkills).values(
        body.skills.map((s) => ({
          internshipId: created.id,
          skillId: skillIdBySlug.get(s.slug)!,
          requiredLevel: s.requiredLevel,
          weight: s.weight,
        }))
      );

      return created;
    });

    return NextResponse.json({ offer }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
