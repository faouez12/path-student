import { NextResponse } from "next/server";
import { checkPostgresHealth } from "@/server/db";
import { checkRedisHealth } from "@/server/redis";
import { checkStorageHealth } from "@/server/storage";

type ServiceState = {
  status: "up" | "down";
  error?: string;
};

function settleResult(result: PromiseSettledResult<void>): ServiceState {
  if (result.status === "fulfilled") {
    return { status: "up" };
  }
  return {
    status: "down",
    error: result.reason instanceof Error ? result.reason.message : "Unknown error",
  };
}

/**
 * Reports live connectivity status for PostgreSQL, Redis, and MinIO.
 */
export async function GET() {
  const [pgResult, redisResult, minioResult] = await Promise.allSettled([
    checkPostgresHealth(),
    checkRedisHealth(),
    checkStorageHealth(),
  ]);

  const services = {
    postgres: settleResult(pgResult),
    redis: settleResult(redisResult),
    minio: settleResult(minioResult),
  };

  const healthy =
    services.postgres.status === "up" &&
    services.redis.status === "up" &&
    services.minio.status === "up";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      services,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
