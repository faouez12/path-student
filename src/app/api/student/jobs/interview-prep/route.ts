import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";

const prepSchema = z.object({
  jobTitle: z.string().trim().min(2).max(200),
  companyName: z.string().trim().min(1).max(160),
  jobDescription: z.string().trim().max(4000).optional(),
  missingSkills: z.array(z.string()).max(8).optional(),
  locale: z.enum(["fr", "en", "ar"]).optional(),
});

const prepOutputSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().min(10).max(280),
        hint: z.string().min(10).max(320),
      })
    )
    .min(3)
    .max(5),
});

/**
 * Generates 5 realistic interview questions + concise answer hints tailored to a specific job.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = prepSchema.parse(await request.json());
    const locale = body.locale ?? user.preferredLocale ?? "en";
    const langLabel =
      locale === "fr" ? "French" : locale === "ar" ? "Arabic" : "English";

    const missing = body.missingSkills?.slice(0, 4) ?? [];

    const aiResult = await generateStructuredJson({
      system: `You are a practical career coach preparing a student for a job interview in ${langLabel}. Generate exactly 5 realistic interview questions and a short actionable hint for each.`,
      prompt: [
        `Role: ${body.jobTitle} at ${body.companyName}`,
        body.jobDescription ? `Description: ${body.jobDescription.slice(0, 1200)}` : "",
        missing.length > 0 ? `Candidate skill gaps to probe: ${missing.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      schema: prepOutputSchema,
    });

    if (aiResult?.questions?.length) {
      return NextResponse.json({ questions: aiResult.questions, source: "ai" });
    }

    const focusSkill = missing[0] || "the core tools required in this role";
    const fallbackQuestions = [
      {
        question: `Why are you interested in the ${body.jobTitle} role at ${body.companyName}?`,
        hint: "Connect one specific project or course from your background directly to what the company builds.",
      },
      {
        question: `Walk me through a project you built or worked on that best prepares you for this position.`,
        hint: "Use Problem → Your Action → Concrete Result in under 90 seconds.",
      },
      {
        question: `How would you get up to speed quickly on ${focusSkill}?`,
        hint: "Show your learning process: official docs, hands-on mini project, and asking sharp questions.",
      },
      {
        question: `Tell me about a time you got stuck on a task or disagreed with a teammate.`,
        hint: "Focus on how you communicated clearly, tested assumptions, and moved the work forward.",
      },
      {
        question: `What questions do you have for us about this role or the team?`,
        hint: "Ask about what success looks like in the first 60–90 days and how feedback works.",
      },
    ];

    return NextResponse.json({ questions: fallbackQuestions, source: "template" });
  } catch (error) {
    return handleApiError(error);
  }
}
