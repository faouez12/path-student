import { setRequestLocale } from "next-intl/server";
import { ExaminerRoomView } from "@/features/examiner/components/ExaminerRoomView";
import { getExaminerCopy } from "@/features/examiner/copy";
import { parseLocale } from "@/server/i18n/locale";

type ExaminerPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ExaminerPage({ params }: ExaminerPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const copy = await getExaminerCopy();
  return <ExaminerRoomView locale={locale} copy={copy} />;
}
