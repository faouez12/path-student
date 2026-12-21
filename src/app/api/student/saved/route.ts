import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  internships,
  savedOpportunities,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

const saveSchema = z.object({
  internshipId: z.string().uuid(),
});

/**
 * Lists all jobs/internships/PFE bookmarked by the signed-in student.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const locale = parseLocale(
      new URL(request.url).searchParams.get("locale") ?? user.preferredLocale
    );
    const db = getDb();

    const rows = await db
      .select({
        internshipId: internships.id,
        savedAt: savedOpportunities.savedAt,
        title: internships.title,
        description: internships.description,
        city: internships.city,
        workMode: internships.workMode,
        category: internships.category,
        externalUrl: internships.externalUrl,
        externalCompanyName: internships.externalCompanyName,
        companyName: companyProfiles.companyName,
        isVerifiedPartner: companyProfiles.isVerifiedPartner,
        fieldSlug: fields.slug,
        fieldNameFr: fields.nameFr,
        fieldNameEn: fields.nameEn,
        fieldNameAr: fields.nameAr,
      })
      .from(savedOpportunities)
      .innerJoin(internships, eq(savedOpportunities.internshipId, internships.id))
      .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
      .innerJoin(fields, eq(internships.fieldId, fields.id))
      .where(eq(savedOpportunities.userId, user.id))
      .orderBy(desc(savedOpportunities.savedAt));

    return NextResponse.json({
      saved: rows.map((r) => ({
        id: r.internshipId,
        savedAt: r.savedAt,
        title: r.title,
        description: r.description,
        city: r.city,
        workMode: r.workMode,
        category: r.category,
        externalUrl: r.externalUrl,
        companyName: r.externalCompanyName || r.companyName,
        isVerifiedPartner: r.isVerifiedPartner,
        field: {
          slug: r.fieldSlug,
          name: pickLocalized(
            { nameFr: r.fieldNameFr, nameEn: r.fieldNameEn, nameAr: r.fieldNameAr },
            "name",
            locale
          ),
        },
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Bookmarks an opportunity for the signed-in student.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = saveSchema.parse(await request.json());
    const db = getDb();

    await db
      .insert(savedOpportunities)
      .values({
        userId: user.id,
        internshipId: body.internshipId,
      })
      .onConflictDoNothing();

    return NextResponse.json({ ok: true, internshipId: body.internshipId });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Removes a bookmarked opportunity for the signed-in student.
 */
export async function DELETE(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const internshipId = new URL(request.url).searchParams.get("internshipId");
    const parsed = saveSchema.parse({ internshipId });
    const db = getDb();

    await db
      .delete(savedOpportunities)
      .where(
        and(
          eq(savedOpportunities.userId, user.id),
          eq(savedOpportunities.internshipId, parsed.internshipId)
        )
      );

    return NextResponse.json({ ok: true, internshipId: parsed.internshipId });
  } catch (error) {
    return handleApiError(error);
  }
}
