import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  jobSimulations,
  simulationSubmissions,
  studentProfiles,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const submitSimSchema = z.object({
  submissionText: z.string().trim().min(25).max(5000),
  artifactUrl: z.string().url().optional(),
});

const simEvalSchema = z.object({
  scorePct: z.number().int().min(0).max(100),
  feedback: z.string().min(5),
});

/**
 * Evaluates a student's job simulation deliverable and awards the company badge + XP.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: simulationId } = await context.params;
    const { user } = await requireRole(["student"], request.headers);
    const body = submitSimSchema.parse(await request.json());
    const db = getDb();

    const [sim] = await db
      .select()
      .from(jobSimulations)
      .where(and(eq(jobSimulations.id, simulationId), eq(jobSimulations.isActive, true)))
      .limit(1);

    if (!sim) {
      throw new AppError(404, "SIMULATION_NOT_FOUND", "Job simulation not found");
    }

    const aiEval = await generateStructuredJson({
      system:
        "Evaluate this student's practical job simulation deliverable against the expected deliverable. Return scorePct (0..100) and concise feedback.",
      prompt: JSON.stringify({
        title: sim.title,
        expectedDeliverable: sim.briefPayload.expectedDeliverable,
        tasks: sim.briefPayload.tasks,
        submissionText: body.submissionText,
      }),
      schema: simEvalSchema,
    });

    const words = body.submissionText.split(/\s+/).filter(Boolean).length;
    const fallbackScore = words >= 30 ? 85 : words >= 15 ? 70 : 50;
    const scorePct = aiEval?.scorePct ?? fallbackScore;
    const badgeAwarded = scorePct >= 60;
    const feedback =
      aiEval?.feedback ??
      (badgeAwarded
        ? `Great practical deliverable! Earned badge: ${sim.badgeLabel}.`
        : "Expand your deliverable to address all simulation tasks to earn the badge.");

    const now = new Date();
    const [existingSub] = await db
      .select()
      .from(simulationSubmissions)
      .where(
        and(
          eq(simulationSubmissions.simulationId, sim.id),
          eq(simulationSubmissions.studentUserId, user.id)
        )
      )
      .limit(1);

    const previouslyAwarded = existingSub?.badgeAwarded ?? false;

    const [submission] = await db
      .insert(simulationSubmissions)
      .values({
        simulationId: sim.id,
        studentUserId: user.id,
        submissionText: body.submissionText,
        artifactUrl: body.artifactUrl ?? null,
        scorePct,
        badgeAwarded,
        feedback,
        submittedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          simulationSubmissions.simulationId,
          simulationSubmissions.studentUserId,
        ],
        set: {
          submissionText: body.submissionText,
          artifactUrl: body.artifactUrl ?? null,
          scorePct,
          badgeAwarded: previouslyAwarded || badgeAwarded,
          feedback,
          submittedAt: now,
        },
      })
      .returning();

    if (badgeAwarded && !previouslyAwarded) {
      const [profile] = await db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1);

      if (profile) {
        await db
          .update(studentProfiles)
          .set({ xp: profile.xp + 40, lastActivityAt: now, updatedAt: now })
          .where(eq(studentProfiles.userId, user.id));
      }
    }

    return NextResponse.json({
      submission,
      badgeLabel: badgeAwarded ? sim.badgeLabel : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
