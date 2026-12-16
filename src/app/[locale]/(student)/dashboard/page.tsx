import { setRequestLocale } from "next-intl/server";
import { StudentDashboardView } from "@/features/dashboard/components/StudentDashboardView";
import { getDashboardCopy } from "@/features/dashboard/copy";
import { parseLocale } from "@/server/i18n/locale";

type DashboardPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function StudentDashboardPage({
  params,
}: DashboardPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getDashboardCopy();
  return <StudentDashboardView locale={locale} copy={copy} />;
}
