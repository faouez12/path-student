import { and, desc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getOptionalAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  applications,
  companyProfiles,
  fields,
  internshipSkills,
  internships,
  userSkillScores,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { getStudentEntitlements } from "@/server/services/entitlements";
import { calculateMatchFromRows } from "@/server/services/internship-match";
import { computeStudentReadiness } from "@/server/services/readiness";

/**
 * Lists all active internships (always free to browse) with live student match % and apply eligibility.
 */
export async function GET(request: Request) {
  try {
    const auth = await getOptionalAuth(request.headers);
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(
      searchParams.get("locale") ?? auth?.user.preferredLocale
    );
    const fieldSlug = searchParams.get("field")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const workMode = searchParams.get("workMode")?.trim() || "";
    const paidParam = searchParams.get("paid")?.trim();
    const query = searchParams.get("q")?.trim() || "";

    const db = getDb();
    const conditions: SQL[] = [eq(internships.isActive, true)];
    if (fieldSlug) conditions.push(eq(fields.slug, fieldSlug));
    if (city) conditions.push(ilike(internships.city, `%${city}%`));
    if (
      workMode === "remote" ||
      workMode === "hybrid" ||
      workMode === "onsite"
    ) {
      conditions.push(eq(internships.workMode, workMode));
    }
    if (paidParam === "true") conditions.push(eq(internships.isPaid, true));
    if (paidParam === "false") conditions.push(eq(internships.isPaid, false));
    if (query) {
      const pattern = `%${query}%`;
      conditions.push(
        or(ilike(internships.title, pattern), ilike(internships.description, pattern))!
      );
    }

    const offerRows = await db
      .select({
        id: internships.id,
        category: internships.category,
        externalUrl: internships.externalUrl,
        externalCompanyName: internships.externalCompanyName,
        title: internships.title,
        description: internships.description,
        city: internships.city,
        workMode: internships.workMode,
        durationMonths: internships.durationMonths,
        isPaid: internships.isPaid,
        stipendTnd: internships.stipendTnd,
        isSponsored: internships.isSponsored,
        minReadinessPct: internships.minReadinessPct,
        latitude: internships.latitude,
        longitude: internships.longitude,
        createdAt: internships.createdAt,
        fieldSlug: fields.slug,
        fieldNameFr: fields.nameFr,
        fieldNameEn: fields.nameEn,
        fieldNameAr: fields.nameAr,
        companyName: companyProfiles.companyName,
        companySlug: companyProfiles.slug,
        companyVerified: companyProfiles.isVerifiedPartner,
      })
      .from(internships)
      .innerJoin(fields, eq(internships.fieldId, fields.id))
      .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
      .where(and(...conditions))
      .orderBy(desc(internships.isSponsored), desc(internships.createdAt));

    const offerIds = offerRows.map((o) => o.id);
    const reqSkills =
      offerIds.length > 0
        ? await db
            .select()
            .from(internshipSkills)
            .where(inArray(internshipSkills.internshipId, offerIds))
        : [];

    const reqsByOfferId = new Map<string, typeof reqSkills>();
    for (const req of reqSkills) {
      const list = reqsByOfferId.get(req.internshipId) ?? [];
      list.push(req);
      reqsByOfferId.set(req.internshipId, list);
    }

    const isStudent = auth?.user.role === "student";
    let studentScores: Array<{ skillId: string; achievedLevel: number }> = [];
    let studentReadinessPct = 0;
    let canOneClickApply = false;
    const appliedInternshipIds = new Set<string>();

    if (isStudent && auth) {
      const [scores, readiness, entitlements, myApps] = await Promise.all([
        db
          .select({
            skillId: userSkillScores.skillId,
            achievedLevel: userSkillScores.achievedLevel,
          })
          .from(userSkillScores)
          .where(eq(userSkillScores.userId, auth.user.id)),
        computeStudentReadiness(auth.user.id, locale),
        getStudentEntitlements(auth.user.id),
        db
          .select({ internshipId: applications.internshipId })
          .from(applications)
          .where(eq(applications.studentUserId, auth.user.id)),
      ]);
      studentScores = scores;
      studentReadinessPct = readiness.readinessPct;
      canOneClickApply = entitlements.canOneClickApply;
      for (const app of myApps) {
        appliedInternshipIds.add(app.internshipId);
      }
    }

    const items = offerRows.map((offer) => {
      const offerReqs = reqsByOfferId.get(offer.id) ?? [];
      const matchScorePct = isStudent
        ? calculateMatchFromRows(offerReqs, studentScores)
        : null;

      let blockReason: "sign_in_required" | "readiness_too_low" | "upgrade_required" | null =
        null;
      if (!auth) {
        blockReason = "sign_in_required";
      } else if (isStudent) {
        if (studentReadinessPct < offer.minReadinessPct) {
          blockReason = "readiness_too_low";
        } else if (!canOneClickApply) {
          blockReason = "upgrade_required";
        }
      }

      return {
        id: offer.id,
        category: offer.category,
        externalUrl: offer.externalUrl,
        title: offer.title,
        description: offer.description,
        city: offer.city,
        workMode: offer.workMode,
        durationMonths: offer.durationMonths,
        isPaid: offer.isPaid,
        stipendTnd: offer.stipendTnd,
        isSponsored: offer.isSponsored,
        minReadinessPct: offer.minReadinessPct,
        coordinates:
          offer.latitude !== null && offer.longitude !== null
            ? { lat: offer.latitude, lng: offer.longitude }
            : null,
        field: {
          slug: offer.fieldSlug,
          name: pickLocalized(
            {
              nameFr: offer.fieldNameFr,
              nameEn: offer.fieldNameEn,
              nameAr: offer.fieldNameAr,
            },
            "name",
            locale
          ),
        },
        company: {
          name: offer.externalCompanyName || offer.companyName,
          slug: offer.companySlug,
          isVerifiedPartner: offer.externalUrl ? false : offer.companyVerified,
        },
        matchScorePct,
        alreadyApplied: appliedInternshipIds.has(offer.id),
        canApply: isStudent && blockReason === null && !appliedInternshipIds.has(offer.id),
        blockReason,
      };
    });

    if (isStudent) {
      items.sort((a, b) => {
        if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
        return (b.matchScorePct ?? 0) - (a.matchScorePct ?? 0);
      });
    }

    return NextResponse.json({
      locale,
      freeBrowse: true,
      internships: items,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
