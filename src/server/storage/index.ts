import {
  CreateBucketCommand,
  HeadBucketCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getEnv } from "@/server/env";

type GlobalWithS3 = typeof globalThis & {
  __s3Client?: S3Client;
};

const globalForS3 = globalThis as GlobalWithS3;

/**
 * Returns the S3-compatible MinIO client singleton.
 */
export function getStorageClient(): S3Client {
  if (!globalForS3.__s3Client) {
    const env = getEnv();
    globalForS3.__s3Client = new S3Client({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY,
        secretAccessKey: env.S3_SECRET_KEY,
      },
    });
  }
  return globalForS3.__s3Client;
}

/**
 * Ensures the configured application bucket exists in MinIO.
 */
export async function ensureBucketExists(): Promise<void> {
  const { S3_BUCKET } = getEnv();
  const client = getStorageClient();

  try {
    await client.send(new HeadBucketCommand({ Bucket: S3_BUCKET }));
  } catch (error) {
    const statusCode =
      typeof error === "object" && error !== null && "$metadata" in error
        ? (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode
        : undefined;
    const errorName =
      typeof error === "object" && error !== null && "name" in error
        ? String((error as { name?: unknown }).name)
        : undefined;

    if (statusCode === 404 || errorName === "NotFound") {
      await client.send(new CreateBucketCommand({ Bucket: S3_BUCKET }));
      return;
    }
    throw error;
  }
}

/**
 * Verifies MinIO connectivity and ensures the upload bucket is available.
 */
export async function checkStorageHealth(): Promise<void> {
  await ensureBucketExists();
}
