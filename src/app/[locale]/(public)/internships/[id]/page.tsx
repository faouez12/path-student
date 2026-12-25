import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { OpportunityDetailView } from "@/features/internships/components/OpportunityDetailView";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  fields,
  internships,
  internshipSkills,
  opportunitySources,
  skills,
} from "@/server/db/schema";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";

export const instant = false;

type OpportunityPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

async function OpportunityDetailLoader({ params }: OpportunityPageProps) {
  const { locale: rawLocale, id } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const db = getDb();
  const [row] = await db
    .select({
      id: internships.id,
      title: internships.title,
      description: internships.description,
      category: internships.category,
      city: internships.city,
      workMode: internships.workMode,
      durationMonths: internships.durationMonths,
      isPaid: internships.isPaid,
      stipendTnd: internships.stipendTnd,
      externalUrl: internships.externalUrl,
      externalCompanyName: internships.externalCompanyName,
      publishedAt: internships.publishedAt,
      createdAt: internships.createdAt,
      companyName: companyProfiles.companyName,
      fieldSlug: fields.slug,
      fieldNameFr: fields.nameFr,
      fieldNameEn: fields.nameEn,
      fieldNameAr: fields.nameAr,
      sourceName: opportunitySources.name,
    })
    .from(internships)
    .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
    .innerJoin(fields, eq(internships.fieldId, fields.id))
    .leftJoin(opportunitySources, eq(internships.sourceId, opportunitySources.id))
    .where(eq(internships.id, id))
    .limit(1);

  if (!row) {
    notFound();
  }

  const skillRows = await db
    .select({
      nameFr: skills.nameFr,
      nameEn: skills.nameEn,
      nameAr: skills.nameAr,
    })
    .from(internshipSkills)
    .innerJoin(skills, eq(internshipSkills.skillId, skills.id))
    .where(eq(internshipSkills.internshipId, row.id));

  const publishedDate = row.publishedAt ?? row.createdAt;

  return (
    <OpportunityDetailView
      opportunity={{
        id: row.id,
        title: row.title,
        description: row.description,
        companyName: row.externalCompanyName || row.companyName,
        fieldSlug: row.fieldSlug,
        fieldName: pickLocalized(
          { nameFr: row.fieldNameFr, nameEn: row.fieldNameEn, nameAr: row.fieldNameAr },
          "name",
          locale
        ),
        category: row.category,
        city: row.city,
        workMode: row.workMode,
        durationMonths: row.durationMonths,
        isPaid: row.isPaid,
        stipendTnd: row.stipendTnd,
        externalUrl: row.externalUrl,
        sourceName: row.sourceName,
        publishedAtIso: publishedDate ? publishedDate.toISOString() : null,
        skills: skillRows.map((s) => pickLocalized(s, "name", locale)),
      }}
    />
  );
}

export default function OpportunityDetailPage({ params }: OpportunityPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-xs font-bold uppercase tracking-widest text-[#111315]/60">
          Loading opportunity...
        </div>
      }
    >
      <OpportunityDetailLoader params={params} />
    </Suspense>
  );
}
