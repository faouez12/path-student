import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import {
  syncMicrosoftLearnModules,
  upsertExternalCourses,
} from "@/server/services/course-sync";

const syncRequestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("microsoft_learn"),
    skillSlug: z.string().trim().min(1),
    query: z.string().trim().min(2),
    limit: z.number().int().min(1).max(20).optional(),
  }),
  z.object({
    mode: z.literal("batch_import"),
    courses: z
      .array(
        z.object({
          skillSlug: z.string().trim().min(1),
          sourceType: z.enum([
            "youtube",
            "udemy",
            "coursera",
            "freecodecamp",
            "uvt_aneti",
            "local_partner",
          ]),
          externalId: z.string().trim().min(1),
          title: z.string().trim().min(3),
          provider: z.string().trim().min(2),
          url: z.string().url(),
          embedUrl: z.string().url().optional(),
          thumbnailUrl: z.string().url().optional(),
          affiliateTag: z.string().trim().max(80).optional(),
          format: z.enum(["short", "long", "certificate"]).optional(),
          durationWeeks: z.number().int().min(1).max(52).optional(),
          isFree: z.boolean().optional(),
          priceTnd: z.number().int().min(0).optional(),
          language: z.enum(["fr", "ar", "en"]).optional(),
        })
      )
      .min(1)
      .max(50),
  }),
]);

/**
 * Allows Admins to sync external formations from Microsoft Learn or batch-import YouTube/affiliate courses.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = syncRequestSchema.parse(await request.json());

    if (body.mode === "microsoft_learn") {
      const synced = await syncMicrosoftLearnModules({
        skillSlug: body.skillSlug,
        query: body.query,
        limit: body.limit,
      });
      return NextResponse.json({ syncedCount: synced.length, courses: synced });
    }

    const synced = await upsertExternalCourses(body.courses);
    return NextResponse.json({ syncedCount: synced.length, courses: synced });
  } catch (error) {
    return handleApiError(error);
  }
}
