import { and, desc, eq, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getOptionalAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  jobSimulations,
  simulationSubmissions,
  skills,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

/**
 * Lists active Forage-style company job simulations for students and visitors.
 */
export async function GET(request: Request) {
  try {
    const auth = await getOptionalAuth(request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(
      searchParams.get("locale") ?? auth?.user.preferredLocale
    );
    const fieldSlug = searchParams.get("field")?.trim() || "";

    const db = getDb();
    const conditions: SQL[] = [eq(jobSimulations.isActive, true)];
    if (fieldSlug) {
      conditions.push(eq(fields.slug, fieldSlug));
    }

    const rows = await db
      .select({
        id: jobSimulations.id,
        title: jobSimulations.title,
        description: jobSimulations.description,
        briefPayload: jobSimulations.briefPayload,
        estimatedHours: jobSimulations.estimatedHours,
        badgeLabel: jobSimulations.badgeLabel,
        companyName: companyProfiles.companyName,
        companyCity: companyProfiles.city,
        fieldSlug: fields.slug,
        skillSlug: skills.slug,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(jobSimulations)
      .innerJoin(companyProfiles, eq(jobSimulations.companyId, companyProfiles.id))
      .innerJoin(fields, eq(jobSimulations.fieldId, fields.id))
      .innerJoin(skills, eq(jobSimulations.skillId, skills.id))
      .where(and(...conditions))
      .orderBy(desc(jobSimulations.createdAt));

    const completedSet = new Set<string>();
    if (auth?.user.role === "student") {
      const subs = await db
        .select({
          simulationId: simulationSubmissions.simulationId,
          badgeAwarded: simulationSubmissions.badgeAwarded,
        })
        .from(simulationSubmissions)
        .where(eq(simulationSubmissions.studentUserId, auth.user.id));
      for (const s of subs) {
        if (s.badgeAwarded) completedSet.add(s.simulationId);
      }
    }

    return NextResponse.json({
      locale,
      simulations: rows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        brief: r.briefPayload,
        estimatedHours: r.estimatedHours,
        badgeLabel: r.badgeLabel,
        company: { name: r.companyName, city: r.companyCity },
        fieldSlug: r.fieldSlug,
        skill: {
          slug: r.skillSlug,
          name: pickLocalized(
            { nameFr: r.skillNameFr, nameEn: r.skillNameEn, nameAr: r.skillNameAr },
            "name",
            locale
          ),
        },
        completedBadge: completedSet.has(r.id),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
