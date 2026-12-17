import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { generateText, type LanguageModel, Output } from "ai";
import { and, eq } from "drizzle-orm";
import type { ZodType } from "zod";
import { getDb } from "@/server/db";
import { aiPrompts } from "@/server/db/schema";
import { getEnv } from "@/server/env";

/**
 * Returns the configured Vercel AI SDK language model (Google Gemini or OpenAI),
 * or null when no API key is configured (offline/test fallback).
 */
export function getConfiguredLanguageModel(): LanguageModel | null {
  const env = getEnv();
  if (env.NODE_ENV === "test") {
    return null;
  }
  if (env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return google("gemini-3.5-flash-lite");
  }
  if (env.OPENAI_API_KEY) {
    return openai("gpt-4o-mini");
  }
  return null;
}

/**
 * Loads an active system prompt from PostgreSQL `ai_prompts` with a safe default fallback.
 */
export async function loadActivePrompt(
  key: string,
  fallbackPrompt: string
): Promise<string> {
  try {
    const db = getDb();
    const [row] = await db
      .select({ systemPrompt: aiPrompts.systemPrompt })
      .from(aiPrompts)
      .where(and(eq(aiPrompts.key, key), eq(aiPrompts.isActive, true)))
      .limit(1);

    return row?.systemPrompt ?? fallbackPrompt;
  } catch {
    return fallbackPrompt;
  }
}

/**
 * Runs structured JSON generation against the configured LLM, returning null if offline or failed.
 */
export async function generateStructuredJson<T>(params: {
  system: string;
  prompt: string;
  schema: ZodType<T>;
  modelOverride?: LanguageModel | null;
}): Promise<T | null> {
  const model =
    params.modelOverride !== undefined
      ? params.modelOverride
      : getConfiguredLanguageModel();
  if (!model) {
    return null;
  }

  try {
    const result = await generateText({
      model,
      system: params.system,
      prompt: params.prompt,
      output: Output.object({ schema: params.schema }),
      abortSignal: AbortSignal.timeout(12_000),
    });
    return result.output;
  } catch (error) {
    console.warn("AI SDK structured generation failed, using fallback:", error);
    return null;
  }
}
