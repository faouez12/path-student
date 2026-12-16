import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getEnv } from "@/server/env";
import { handleApiError } from "@/server/http/errors";
import { ensureBucketExists, getStorageClient } from "@/server/storage";

const ALLOWED_TYPES = [
  "application/pdf",
  "application/zip",
  "image/png",
  "image/jpeg",
] as const;

const uploadUrlSchema = z.object({
  filename: z.string().trim().min(1).max(140),
  contentType: z.enum(ALLOWED_TYPES),
  sizeBytes: z.number().int().min(1).max(15 * 1024 * 1024),
});

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
}

/**
 * Generates a presigned MinIO PUT URL for student project artifacts.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = uploadUrlSchema.parse(await request.json());

    await ensureBucketExists();
    const { S3_BUCKET } = getEnv();
    const objectKey = `projects/${user.id}/${randomUUID()}-${sanitizeFilename(body.filename)}`;
    const s3 = getStorageClient();

    const uploadUrl = await getSignedUrl(
      s3,
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: objectKey,
        ContentType: body.contentType,
      }),
      { expiresIn: 900 }
    );

    return NextResponse.json({ uploadUrl, objectKey, expiresInSeconds: 900 });
  } catch (error) {
    return handleApiError(error);
  }
}
