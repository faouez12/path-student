import { type SupportedLocale } from "@/server/i18n/locale";

export type FieldSlug = "it" | "management" | "economics";

type QuizOption = {
  id: string;
  labelFr: string;
  labelEn: string;
  labelAr: string;
  weights: Record<FieldSlug, number>;
  tag: string;
};

type QuizQuestion = {
  id: string;
  promptFr: string;
  promptEn: string;
  promptAr: string;
  options: QuizOption[];
};

export const INTEREST_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1_activity",
    promptFr: "Qu'est-ce qui vous attire le plus dans une journée de travail ?",
    promptEn: "What excites you most in a typical workday?",
    promptAr: "ما أكثر ما يجذبك في يوم عمل عادي؟",
    options: [
      {
        id: "a",
        labelFr: "Construire des apps, coder ou automatiser des données",
        labelEn: "Building apps, debugging code, or automating data",
        labelAr: "بناء التطبيقات أو البرمجة أو أتمتة البيانات",
        weights: { it: 3, management: 0, economics: 0 },
        tag: "software_data",
      },
      {
        id: "b",
        labelFr: "Organiser des équipes, lancer des campagnes ou piloter un ERP",
        labelEn: "Coordinating teams, running campaigns, or configuring business flows",
        labelAr: "تنظيم الفرق وإطلاق الحملات أو تسيير أنظمة المؤسسات",
        weights: { it: 1, management: 3, economics: 0 },
        tag: "operations_people",
      },
      {
        id: "c",
        labelFr: "Analyser les chiffres financiers, prix, risques et marchés",
        labelEn: "Analyzing financial numbers, pricing, risks, and market trends",
        labelAr: "تحليل الأرقام المالية والأسعار والمخاطر واتجاهات السوق",
        weights: { it: 0, management: 1, economics: 3 },
        tag: "finance_markets",
      },
    ],
  },
  {
    id: "q2_problem",
    promptFr: "Quel type de problème aimez-vous résoudre en premier ?",
    promptEn: "Which kind of problem do you enjoy solving first?",
    promptAr: "أي نوع من المشكلات تستمتع بحله أولاً؟",
    options: [
      {
        id: "a",
        labelFr: "Trouver pourquoi un bug bloque un site ou une requête SQL",
        labelEn: "Tracing why a bug breaks an app or SQL query",
        labelAr: "تتبع سبب خطأ تقني في تطبيق أو قاعدة بيانات",
        weights: { it: 3, management: 0, economics: 0 },
        tag: "debugging",
      },
      {
        id: "b",
        labelFr: "Débloquer un projet en retard et aligner client & équipe",
        labelEn: "Unblocking a delayed project and aligning client & team",
        labelAr: "حل تعطل مشروع متأخر والتنسيق بين العميل والفريق",
        weights: { it: 0, management: 3, economics: 1 },
        tag: "project_delivery",
      },
      {
        id: "c",
        labelFr: "Comprendre pourquoi la trésorerie baisse malgré les ventes",
        labelEn: "Diagnosing why cash drops despite growing revenue",
        labelAr: "فهم سبب انخفاض السيولة رغم نمو المبيعات",
        weights: { it: 0, management: 1, economics: 3 },
        tag: "financial_diagnosis",
      },
    ],
  },
  {
    id: "q3_tools",
    promptFr: "Quels outils voulez-vous maîtriser cette année ?",
    promptEn: "Which toolkit do you want to master this year?",
    promptAr: "ما الأدوات التي تريد إتقانها هذا العام؟",
    options: [
      {
        id: "a",
        labelFr: "React, TypeScript, Python, SQL et Git",
        labelEn: "React, TypeScript, Python, SQL, and Git",
        labelAr: "React و TypeScript و Python و SQL و Git",
        weights: { it: 3, management: 0, economics: 0 },
        tag: "dev_stack",
      },
      {
        id: "b",
        labelFr: "Odoo ERP, Power BI, Agile/Scrum et outils marketing",
        labelEn: "Odoo ERP, Power BI, Agile/Scrum, and marketing analytics",
        labelAr: "Odoo ERP و Power BI وإدارة المشاريع والتسويق الرقمي",
        weights: { it: 1, management: 3, economics: 0 },
        tag: "business_tools",
      },
      {
        id: "c",
        labelFr: "Modélisation Excel avancée, ratios financiers et économétrie",
        labelEn: "Advanced Excel modeling, financial ratios, and econometrics",
        labelAr: "النمذجة عبر Excel والنسب المالية والاقتصاد القياسي",
        weights: { it: 0, management: 0, economics: 3 },
        tag: "quant_excel",
      },
    ],
  },
  {
    id: "q4_pfe",
    promptFr: "Quel sujet de stage PFE vous motive le plus ?",
    promptEn: "Which internship / PFE project sounds most exciting?",
    promptAr: "أي موضوع تدريب أو مشروع تخرج يحمسك أكثر؟",
    options: [
      {
        id: "a",
        labelFr: "Développer une plateforme web ou un dashboard Data/IA",
        labelEn: "Shipping a web platform or Data/AI dashboard",
        labelAr: "تطوير منصة ويب أو لوحة بيانات وذكاء اصطناعي",
        weights: { it: 3, management: 0, economics: 0 },
        tag: "tech_product",
      },
      {
        id: "b",
        labelFr: "Déployer un workflow PME ou piloter la croissance digitale",
        labelEn: "Rolling out an SME workflow or leading digital growth",
        labelAr: "تطبيق مسار عمل لشركة أو قيادة النمو الرقمي",
        weights: { it: 0, management: 3, economics: 1 },
        tag: "growth_erp",
      },
      {
        id: "c",
        labelFr: "Évaluer un investissement, un pricing ou une étude sectorielle",
        labelEn: "Evaluating an investment, pricing model, or sector study",
        labelAr: "تقييم استثمار أو تسعير أو دراسة سوق قطاعية",
        weights: { it: 0, management: 0, economics: 3 },
        tag: "strategy_risk",
      },
    ],
  },
  {
    id: "q5_hybrid",
    promptFr: "Face à une nouvelle entreprise, que regardez-vous en premier ?",
    promptEn: "When looking at a company, what do you notice first?",
    promptAr: "عندما تنظر إلى شركة جديدة، ما أول ما تلاحظه؟",
    options: [
      {
        id: "a",
        labelFr: "La qualité de son site, app mobile et expérience utilisateur",
        labelEn: "Its website speed, app quality, and technical UX",
        labelAr: "جودة موقعها وتطبيقها وتجربة المستخدم التقنية",
        weights: { it: 3, management: 1, economics: 0 },
        tag: "ux_engineering",
      },
      {
        id: "b",
        labelFr: "Comment elle attire ses clients et gère ses opérations",
        labelEn: "How it acquires customers and organizes operations",
        labelAr: "كيف تجذب العملاء وتدير عملياتها الداخلية",
        weights: { it: 0, management: 3, economics: 1 },
        tag: "marketing_ops",
      },
      {
        id: "c",
        labelFr: "Comment elle gagne de l'argent, fixe ses prix et gère ses coûts",
        labelEn: "Its unit economics, pricing power, and cost structure",
        labelAr: "نموذج أرباحها وتسعيرها وإدارة تكاليفها",
        weights: { it: 0, management: 1, economics: 3 },
        tag: "unit_economics",
      },
    ],
  },
  {
    id: "q6_communication",
    promptFr: "Dans quel rôle vous sentez-vous le plus à l'aise ?",
    promptEn: "Which role makes you feel most confident?",
    promptAr: "في أي دور تشعر بأكبر قدر من الثقة؟",
    options: [
      {
        id: "a",
        labelFr: "Expert technique ou analyste qui résout des cas concrets",
        labelEn: "Technical builder or analyst solving concrete tasks",
        labelAr: "مطور أو محلل يحل مشكلات تقنية ملموسة",
        weights: { it: 3, management: 0, economics: 1 },
        tag: "builder",
      },
      {
        id: "b",
        labelFr: "Coordinateur qui transforme les idées en actions d'équipe",
        labelEn: "Coordinator turning ideas into organized team execution",
        labelAr: "منسق يحول الأفكار إلى خطط عمل منظمة للفريق",
        weights: { it: 1, management: 3, economics: 0 },
        tag: "coordinator",
      },
      {
        id: "c",
        labelFr: "Conseiller analytique qui appuie les décisions financières",
        labelEn: "Analytical advisor guiding financial and strategic choices",
        labelAr: "مستشار تحليلي يدعم القرارات المالية والاستراتيجية",
        weights: { it: 0, management: 1, economics: 3 },
        tag: "advisor",
      },
    ],
  },
];

/**
 * Returns localized interest quiz questions without exposing internal scoring weights.
 */
export function getLocalizedInterestQuiz(locale: SupportedLocale) {
  return INTEREST_QUIZ_QUESTIONS.map((q) => ({
    id: q.id,
    prompt:
      locale === "ar" ? q.promptAr : locale === "en" ? q.promptEn : q.promptFr,
    options: q.options.map((opt) => ({
      id: opt.id,
      label:
        locale === "ar"
          ? opt.labelAr
          : locale === "en"
          ? opt.labelEn
          : opt.labelFr,
    })),
  }));
}

/**
 * Computes field fit percentages and derived interest tags from onboarding quiz answers.
 */
export function scoreInterestQuiz(
  answers: Array<{ questionId: string; optionId: string }>
) {
  const totals: Record<FieldSlug, number> = {
    it: 0,
    management: 0,
    economics: 0,
  };
  const tags = new Set<string>();

  const questionMap = new Map(INTEREST_QUIZ_QUESTIONS.map((q) => [q.id, q]));

  for (const ans of answers) {
    const question = questionMap.get(ans.questionId);
    if (!question) continue;
    const option = question.options.find((o) => o.id === ans.optionId);
    if (!option) continue;

    totals.it += option.weights.it;
    totals.management += option.weights.management;
    totals.economics += option.weights.economics;
    tags.add(option.tag);
  }

  const grandTotal = totals.it + totals.management + totals.economics;
  const fieldFitPct: Record<FieldSlug, number> =
    grandTotal > 0
      ? {
          it: Math.round((totals.it / grandTotal) * 100),
          management: Math.round((totals.management / grandTotal) * 100),
          economics: Math.round((totals.economics / grandTotal) * 100),
        }
      : { it: 34, management: 33, economics: 33 };

  const recommendedFieldSlug = (
    Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "it"
  ) as FieldSlug;

  return {
    recommendedFieldSlug,
    fieldFitPct,
    interestTags: Array.from(tags),
  };
}
