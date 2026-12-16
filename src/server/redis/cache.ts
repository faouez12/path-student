import { getRedis } from "@/server/redis";

/**
 * Reads a JSON value from Redis or computes, caches, and returns it.
 */
export async function withRedisCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }

  const cacheKey = `cache:${key}`;
  const cached = await redis.get(cacheKey);
  if (cached !== null) {
    return JSON.parse(cached) as T;
  }

  const fresh = await fetcher();
  await redis.set(cacheKey, JSON.stringify(fresh), "EX", ttlSeconds);
  return fresh;
}

/**
 * Deletes cached keys matching a prefix (for Admin CMS invalidation).
 */
export async function invalidateCachePrefix(prefix: string): Promise<void> {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }
  const keys = await redis.keys(`cache:${prefix}*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
