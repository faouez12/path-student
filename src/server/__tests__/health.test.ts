import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";
import { closeDb } from "@/server/db";
import { getEnv, resetEnvCache } from "@/server/env";
import { closeRedis } from "@/server/redis";

describe("BE-003 runtime infrastructure", () => {
  afterAll(async () => {
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("validates required environment variables", () => {
    resetEnvCache();
    const env = getEnv();
    expect(env.DATABASE_URL).toContain("postgresql://");
    expect(env.REDIS_URL).toContain("redis://");
    expect(env.S3_BUCKET).toBeTruthy();
  });

  it("connects to PostgreSQL, Redis, and MinIO via GET /api/health", async () => {
    const response = await GET();
    const body = (await response.json()) as {
      status: string;
      services: {
        postgres: { status: string; error?: string };
        redis: { status: string; error?: string };
        minio: { status: string; error?: string };
      };
    };

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.services.postgres.status).toBe("up");
    expect(body.services.redis.status).toBe("up");
    expect(body.services.minio.status).toBe("up");
  });
});
