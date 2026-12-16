import { z } from "zod";
import {
  generateStructuredJson,
  loadActivePrompt,
} from "@/server/ai/provider";

export type GradableTask = {
  id: string;
  taskType: string;
  promptFr: string;
  promptEn: string;
  promptAr: string;
  rubric: Record<string, unknown>;
  maxScore: number;
};

export type TaskAnswerInput = {
  taskId: string;
  response: string | number;
};

export type GradedTaskResult = {
  taskId: string;
  score: number;
  maxScore: number;
  feedbackFr: string;
  feedbackEn: string;
  feedbackAr: string;
};

export type OpenTaskEvaluator = (
  task: GradableTask,
  response: string
) => Promise<Omit<GradedTaskResult, "taskId" | "maxScore">>;

const llmGradeSchema = z.object({
  score: z.number().int().min(0),
  feedbackFr: z.string().min(5),
  feedbackEn: z.string().min(5),
  feedbackAr: z.string().min(5),
});

function scoreDeterministicOpenTask(
  task: GradableTask,
  rawResponse: string
): Omit<GradedTaskResult, "taskId" | "maxScore"> {
  const text = rawResponse.trim();
  const lower = text.toLowerCase();

  if (text.length < 10) {
    return {
      score: 0,
      feedbackFr: "Réponse trop courte. Développez votre raisonnement pratique.",
      feedbackEn: "Answer is too short. Provide a concrete practical explanation.",
      feedbackAr: "الإجابة قصيرة جداً. يرجى تقديم شرح عملي واضح.",
    };
  }

  const expectedConcepts = Array.isArray(task.rubric.expectedConcepts)
    ? (task.rubric.expectedConcepts as string[])
    : [];

  if (expectedConcepts.length > 0) {
    const matched = expectedConcepts.filter((concept) =>
      concept
        .toLowerCase()
        .split(/\s+|\//)
        .some((token) => token.length > 2 && lower.includes(token))
    ).length;

    const targetHits = Math.max(1, Math.min(2, expectedConcepts.length));
    const ratio = Math.min(1, matched / targetHits);
    const score = Math.round(task.maxScore * Math.max(0.25, ratio));

    if (score >= Math.ceil(task.maxScore * 0.75)) {
      return {
        score,
        feedbackFr: "Bonne identification des concepts clés et de l'action corrective.",
        feedbackEn: "Strong identification of the core issue and corrective fix.",
        feedbackAr: "تحديد جيد للمشكلة الأساسية والحل الصحيح.",
      };
    }

    return {
      score,
      feedbackFr: `Piste partielle. Concepts attendus : ${expectedConcepts.join(", ")}.`,
      feedbackEn: `Partial credit. Key concepts expected: ${expectedConcepts.join(", ")}.`,
      feedbackAr: `إجابة جزئية. المفاهيم المطلوبة: ${expectedConcepts.join("، ")}.`,
    };
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const ratio = wordCount >= 14 ? 1 : wordCount >= 8 ? 0.7 : 0.4;
  const score = Math.round(task.maxScore * ratio);

  return {
    score,
    feedbackFr:
      ratio >= 0.7
        ? "Communication claire et structurée."
        : "Ajoutez plus de précision professionnelle et un prochain jalon clair.",
    feedbackEn:
      ratio >= 0.7
        ? "Clear, structured professional communication."
        : "Add clearer context and a concrete next step.",
    feedbackAr:
      ratio >= 0.7
        ? "تواصل مهني واضح ومنظم."
        : "أضف تفاصيل أوضح وخطوة تالية محددة.",
  };
}

/**
 * Grades a single quest task using deterministic rules for structured tasks
 * and Vercel AI SDK (with prompt lookup + deterministic fallback) for open tasks.
 */
export async function gradeQuestTask(
  task: GradableTask,
  answer: TaskAnswerInput | undefined,
  openEvaluator?: OpenTaskEvaluator
): Promise<GradedTaskResult> {
  if (!answer) {
    return {
      taskId: task.id,
      score: 0,
      maxScore: task.maxScore,
      feedbackFr: "Aucune réponse soumise.",
      feedbackEn: "No answer submitted.",
      feedbackAr: "لم يتم تقديم إجابة.",
    };
  }

  if (task.taskType === "mcq" || task.taskType === "case_study") {
    const expected = String(task.rubric.correctOption ?? "").trim().toLowerCase();
    const given = String(answer.response).trim().toLowerCase();
    const correct = expected.length > 0 && given === expected;
    return {
      taskId: task.id,
      score: correct ? task.maxScore : 0,
      maxScore: task.maxScore,
      feedbackFr: correct ? "Bonne décision." : "Option incorrecte — revoyez le scénario.",
      feedbackEn: correct ? "Correct decision." : "Incorrect choice — review the scenario.",
      feedbackAr: correct ? "قرار صحيح." : "خيار غير صحيح — راجع الحالة العملية.",
    };
  }

  if (task.taskType === "spreadsheet") {
    const expectedNum = Number(task.rubric.expectedNumber);
    const givenNum = Number(String(answer.response).replace(",", ".").trim());
    const correct =
      Number.isFinite(expectedNum) &&
      Number.isFinite(givenNum) &&
      Math.abs(givenNum - expectedNum) <= 0.01;
    return {
      taskId: task.id,
      score: correct ? task.maxScore : 0,
      maxScore: task.maxScore,
      feedbackFr: correct
        ? "Calcul exact."
        : `Résultat attendu : ${expectedNum}. Vérifiez votre formule.`,
      feedbackEn: correct
        ? "Exact calculation."
        : `Expected ${expectedNum}. Double-check your formula.`,
      feedbackAr: correct
        ? "حساب دقيق."
        : `النتيجة المتوقعة هي ${expectedNum}. راجع المعادلة.`,
    };
  }

  const textResponse = String(answer.response);
  if (openEvaluator) {
    const evaluated = await openEvaluator(task, textResponse);
    return {
      taskId: task.id,
      maxScore: task.maxScore,
      score: Math.max(0, Math.min(task.maxScore, evaluated.score)),
      feedbackFr: evaluated.feedbackFr,
      feedbackEn: evaluated.feedbackEn,
      feedbackAr: evaluated.feedbackAr,
    };
  }

  const systemPrompt = await loadActivePrompt(
    "quest_practical_grader_v1",
    "You are a strict Tunisian career assessor. Grade the answer fairly against the rubric."
  );

  const aiResult = await generateStructuredJson({
    system: systemPrompt,
    prompt: JSON.stringify({
      taskType: task.taskType,
      promptEn: task.promptEn,
      promptFr: task.promptFr,
      rubric: task.rubric,
      maxScore: task.maxScore,
      studentAnswer: textResponse,
    }),
    schema: llmGradeSchema,
  });

  if (aiResult) {
    return {
      taskId: task.id,
      maxScore: task.maxScore,
      score: Math.max(0, Math.min(task.maxScore, aiResult.score)),
      feedbackFr: aiResult.feedbackFr,
      feedbackEn: aiResult.feedbackEn,
      feedbackAr: aiResult.feedbackAr,
    };
  }

  const deterministic = scoreDeterministicOpenTask(task, textResponse);
  return {
    taskId: task.id,
    maxScore: task.maxScore,
    ...deterministic,
  };
}

/**
 * Converts a percentage score (0..100) into the 1..5 skill proficiency scale.
 */
export function scorePctToSkillLevel(scorePct: number): number {
  if (scorePct >= 90) return 5;
  if (scorePct >= 75) return 4;
  if (scorePct >= 60) return 3;
  if (scorePct >= 35) return 2;
  if (scorePct > 0) return 1;
  return 0;
}
