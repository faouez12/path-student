import { setRequestLocale } from "next-intl/server";
import { JobDetailView } from "@/features/jobs/components/JobDetailView";
import { getJobsCopy } from "@/features/jobs/copy";
import { getDetailCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type JobDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [copy, detailCopy] = await Promise.all([
    getJobsCopy(),
    getDetailCopy(),
  ]);
  return <JobDetailView slug={slug} locale={locale} copy={copy} detailCopy={detailCopy} />;
}
