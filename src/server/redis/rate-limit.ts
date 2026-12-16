import { randomUUID } from "node:crypto";
import { RateLimitError } from "@/server/http/errors";
import { getRedis } from "@/server/redis";

export type RateLimitRule = {
  windowSeconds: number;
  maxRequests: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export const RATE_LIMIT_RULES = {
  AUTH_LOGIN: { windowSeconds: 60, maxRequests: 10 },
  DEMO_QUEST: { windowSeconds: 300, maxRequests: 15 },
  AI_GRADING: { windowSeconds: 60, maxRequests: 12 },
  API_GENERAL: { windowSeconds: 60, maxRequests: 120 },
} as const satisfies Record<string, RateLimitRule>;

/**
 * Evaluates a sliding-window rate limit using a Redis sorted set.
 */
export async function checkRateLimit(
  key: string,
  rule: RateLimitRule
): Promise<RateLimitResult> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }

  const nowMs = Date.now();
  const windowMs = rule.windowSeconds * 1000;
  const windowStartMs = nowMs - windowMs;
  const redisKey = `rl:${key}`;
  const member = `${nowMs}:${randomUUID()}`;

  const pipeline = redis.pipeline();
  pipeline.zremrangebyscore(redisKey, 0, windowStartMs);
  pipeline.zadd(redisKey, nowMs, member);
  pipeline.zcard(redisKey);
  pipeline.zrange(redisKey, 0, 0, "WITHSCORES");
  pipeline.pexpire(redisKey, windowMs);

  const results = await pipeline.exec();
  if (!results) {
    throw new Error("Redis rate limit pipeline returned null");
  }

  const count = Number(results[2]?.[1] ?? 0);
  const oldestEntry = results[3]?.[1] as string[] | undefined;
  const oldestScoreMs = oldestEntry?.[1] ? Number(oldestEntry[1]) : nowMs;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((oldestScoreMs + windowMs - nowMs) / 1000)
  );

  if (count > rule.maxRequests) {
    // Remove the over-limit entry so rejected retries don't keep extending the block
    await redis.zrem(redisKey, member);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, rule.maxRequests - count),
    retryAfterSeconds: 0,
  };
}

/**
 * Enforces a Redis rate limit rule and throws RateLimitError (429) if exceeded.
 */
export async function enforceRateLimit(
  key: string,
  rule: RateLimitRule
): Promise<RateLimitResult> {
  const result = await checkRateLimit(key, rule);
  if (!result.allowed) {
    throw new RateLimitError(result.retryAfterSeconds);
  }
  return result;
}
