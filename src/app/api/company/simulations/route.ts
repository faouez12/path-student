import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  jobSimulations,
  skills,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const createSimulationSchema = z.object({
  fieldSlug: z.string().trim().min(1),
  skillSlug: z.string().trim().min(1),
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(20).max(4000),
  tasks: z.array(z.string().trim().min(5)).min(1).max(6),
  expectedDeliverable: z.string().trim().min(5).max(500),
  estimatedHours: z.number().int().min(1).max(20).default(3),
  badgeLabel: z.string().trim().min(3).max(80),
});

/**
 * Lists job simulations owned by the authenticated company.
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
      return NextResponse.json({ simulations: [] });
    }

    const rows = await db
      .select()
      .from(jobSimulations)
      .where(eq(jobSimulations.companyId, company.id))
      .orderBy(desc(jobSimulations.createdAt));

    return NextResponse.json({ simulations: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Allows a partner company to publish a Forage-style virtual job simulation.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["company"], request.headers);
    const body = createSimulationSchema.parse(await request.json());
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
        "Complete your company profile first"
      );
    }

    const [[fieldRow], [skillRow]] = await Promise.all([
      db.select({ id: fields.id }).from(fields).where(eq(fields.slug, body.fieldSlug)).limit(1),
      db.select({ id: skills.id }).from(skills).where(eq(skills.slug, body.skillSlug)).limit(1),
    ]);

    if (!fieldRow) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${body.fieldSlug}' not found`);
    }
    if (!skillRow) {
      throw new AppError(404, "SKILL_NOT_FOUND", `Skill '${body.skillSlug}' not found`);
    }

    const [simulation] = await db
      .insert(jobSimulations)
      .values({
        companyId: company.id,
        fieldId: fieldRow.id,
        skillId: skillRow.id,
        title: body.title,
        description: body.description,
        briefPayload: {
          tasks: body.tasks,
          expectedDeliverable: body.expectedDeliverable,
        },
        estimatedHours: body.estimatedHours,
        badgeLabel: body.badgeLabel,
      })
      .returning();

    return NextResponse.json({ simulation }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
