import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { createPresignedUpload } from "@/server/storage";

const uploadUrlSchema = z.object({
  filename: z.string().trim().min(1).max(140),
  contentType: z.enum(["application/pdf", "image/png", "image/jpeg"]),
  sizeBytes: z.number().int().min(1).max(10 * 1024 * 1024),
});

/**
 * Generates a presigned MinIO PUT URL for student course completion certificates.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = uploadUrlSchema.parse(await request.json());

    const result = await createPresignedUpload({
      folder: `certificates/${user.id}`,
      filename: body.filename,
      contentType: body.contentType,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
