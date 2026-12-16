import { getRedis } from "@/server/redis";

type TimerPayload = {
  userId: string;
  questId: string;
  expiresAtMs: number;
};

const NETWORK_GRACE_SECONDS = 15;

/**
 * Starts a server-side Redis countdown timer for a quest attempt.
 */
export async function startQuestTimer(params: {
  attemptId: string;
  userId: string;
  questId: string;
  durationSeconds: number;
}): Promise<Date> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }

  const expiresAtMs = Date.now() + params.durationSeconds * 1000;
  const ttlSeconds = Math.max(30, params.durationSeconds + NETWORK_GRACE_SECONDS);

  const payload: TimerPayload = {
    userId: params.userId,
    questId: params.questId,
    expiresAtMs,
  };

  await redis.set(
    `quest:timer:${params.attemptId}`,
    JSON.stringify(payload),
    "EX",
    ttlSeconds
  );

  return new Date(expiresAtMs);
}

/**
 * Checks whether an active Redis quest timer is still valid (falls back to DB timestamp if Redis evicted).
 */
export async function isQuestTimerValid(params: {
  attemptId: string;
  userId: string;
  dbExpiresAt: Date;
}): Promise<boolean> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }

  const raw = await redis.get(`quest:timer:${params.attemptId}`);
  const now = Date.now();

  if (raw) {
    const parsed = JSON.parse(raw) as TimerPayload;
    if (parsed.userId !== params.userId) {
      return false;
    }
    return now <= parsed.expiresAtMs + NETWORK_GRACE_SECONDS * 1000;
  }

  return now <= params.dbExpiresAt.getTime() + NETWORK_GRACE_SECONDS * 1000;
}

/**
 * Deletes the Redis timer once a quest attempt is submitted or expired.
 */
export async function consumeQuestTimer(attemptId: string): Promise<void> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }
  await redis.del(`quest:timer:${attemptId}`);
}
