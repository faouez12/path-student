import { setRequestLocale } from "next-intl/server";
import {
  JobCatalogView,
  type CatalogJobItem,
} from "@/features/jobs/components/JobCatalogView";
import { getJobsCopy } from "@/features/jobs/copy";
import { getPublicFieldsAndJobs } from "@/features/public-pages/data";
import { parseLocale } from "@/server/i18n/locale";

export const instant = false;

type JobsPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function JobsCatalogPage({ params }: JobsPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [copy, catalog] = await Promise.all([
    getJobsCopy(),
    getPublicFieldsAndJobs(locale),
  ]);

  const initialJobs: CatalogJobItem[] = catalog.jobs.map((job) => ({
    slug: job.slug,
    title: job.title,
    summary: job.summary,
    salaryMinTnd: job.salaryMinTnd,
    salaryMaxTnd: job.salaryMaxTnd,
    demandScore: job.demandScore,
    workMode: job.workMode,
    difficulty: job.difficulty,
    countryFocus: job.countryFocus,
    field: {
      slug: job.fieldSlug,
      name: job.fieldName,
    },
    skillCount: 0,
  }));

  return (
    <JobCatalogView locale={locale} initialJobs={initialJobs} copy={copy} />
  );
}
