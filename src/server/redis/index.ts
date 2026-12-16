import Redis from "ioredis";
import { getEnv } from "@/server/env";

type GlobalWithRedis = typeof globalThis & {
  __redisClient?: Redis;
};

const globalForRedis = globalThis as GlobalWithRedis;

/**
 * Creates a Redis connection configured for caching, timers, and BullMQ compatibility.
 */
export function createRedisClient(): Redis {
  const { REDIS_URL } = getEnv();
  return new Redis(REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    connectTimeout: 5000,
    lazyConnect: true,
  });
}

/**
 * Returns the shared application Redis client singleton.
 */
export function getRedis(): Redis {
  if (!globalForRedis.__redisClient) {
    globalForRedis.__redisClient = createRedisClient();
  }
  return globalForRedis.__redisClient;
}

/**
 * Verifies Redis connectivity using PING.
 */
export async function checkRedisHealth(): Promise<void> {
  const client = getRedis();
  if (client.status === "wait") {
    await client.connect();
  }
  const reply = await client.ping();
  if (reply !== "PONG") {
    throw new Error(`Unexpected Redis PING response: ${reply}`);
  }
}

/**
 * Closes the shared Redis client cleanly (for scripts and tests).
 */
export async function closeRedis(): Promise<void> {
  if (globalForRedis.__redisClient) {
    await globalForRedis.__redisClient.quit();
    globalForRedis.__redisClient = undefined;
  }
}
