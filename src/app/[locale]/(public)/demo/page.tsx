import { getTranslations, setRequestLocale } from "next-intl/server";
import { RoadmapSidebarShell } from "@/components/layout/RoadmapSidebarShell";
import {
  DemoQuestRunner,
  type DemoCopy,
} from "@/features/demo-quest/components/DemoQuestRunner";
import { getRoadmapShellCopy } from "@/features/roadmaps/copy";
import { parseLocale } from "@/server/i18n/locale";

type DemoPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function DemoQuestPage({ params }: DemoPageProps) {
  const { locale: rawLocale } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const [sidebarCopy, tDemo] = await Promise.all([
    getRoadmapShellCopy(),
    getTranslations("demo"),
  ]);

  const demoCopy: DemoCopy = {
    backToMaps: tDemo("backToMaps"),
    eyebrow: tDemo("eyebrow"),
    loading: tDemo("loading"),
    errorLoad: tDemo("errorLoad"),
    retry: tDemo("retry"),
    fieldIt: tDemo("fieldIt"),
    fieldManagement: tDemo("fieldManagement"),
    fieldEconomics: tDemo("fieldEconomics"),
    questionProgressTemplate: tDemo.raw("questionProgress") as string,
    typeLabels: {
      code_debug: tDemo("typeLabel.code_debug"),
      case_study: tDemo("typeLabel.case_study"),
      short_answer: tDemo("typeLabel.short_answer"),
      mcq: tDemo("typeLabel.mcq"),
      spreadsheet: tDemo("typeLabel.spreadsheet"),
    },
    answerPlaceholder: tDemo("answerPlaceholder"),
    prevBtn: tDemo("prevBtn"),
    nextBtn: tDemo("nextBtn"),
    submitBtn: tDemo("submitBtn"),
    submitting: tDemo("submitting"),
    resultTitle: tDemo("resultTitle"),
    resultScoreTemplate: tDemo.raw("resultScore") as string,
    resultLowNote: tDemo("resultLowNote"),
    resultHighNote: tDemo("resultHighNote"),
    questionResultPass: tDemo("questionResultPass"),
    questionResultFail: tDemo("questionResultFail"),
    saveCta: tDemo("saveCta"),
    retakeBtn: tDemo("retakeBtn"),
    exploreBtn: tDemo("exploreBtn"),
  };

  return (
    <RoadmapSidebarShell copy={sidebarCopy}>
      <DemoQuestRunner locale={locale} copy={demoCopy} />
    </RoadmapSidebarShell>
  );
}
