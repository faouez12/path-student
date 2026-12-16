import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/server/db";
import * as schema from "@/server/db/schema";
import { getEnv } from "@/server/env";
import { getRedis } from "@/server/redis";

async function ensureRedisConnected() {
  const redis = getRedis();
  if (redis.status === "wait") {
    await redis.connect();
  }
  return redis;
}

function createAuthInstance() {
  const env = getEnv();
  const hasGoogleOAuth =
    env.GOOGLE_CLIENT_ID.length > 0 && env.GOOGLE_CLIENT_SECRET.length > 0;

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
      usePlural: true,
    }),
    secondaryStorage: {
      get: async (key) => {
        const redis = await ensureRedisConnected();
        return redis.get(`auth:${key}`);
      },
      getAndDelete: async (key) => {
        const redis = await ensureRedisConnected();
        return redis.getdel(`auth:${key}`);
      },
      increment: async (key, ttl) => {
        const redis = await ensureRedisConnected();
        const redisKey = `auth:${key}`;
        const count = await redis.eval(
          "local c = redis.call('INCR', KEYS[1]); if c == 1 and tonumber(ARGV[1]) > 0 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])); end; return c;",
          1,
          redisKey,
          String(ttl)
        );
        return Number(count);
      },
      set: async (key, value, ttl) => {
        const redis = await ensureRedisConnected();
        if (ttl && ttl > 0) {
          await redis.set(`auth:${key}`, value, "EX", ttl);
        } else {
          await redis.set(`auth:${key}`, value);
        }
      },
      delete: async (key) => {
        const redis = await ensureRedisConnected();
        await redis.del(`auth:${key}`);
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    ...(hasGoogleOAuth
      ? {
          socialProviders: {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "student",
          input: false,
        },
        preferredLocale: {
          type: "string",
          required: false,
          defaultValue: "fr",
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
      },
    },
    plugins: [nextCookies()],
  });
}

type AuthInstance = ReturnType<typeof createAuthInstance>;

type GlobalWithAuth = typeof globalThis & {
  __betterAuth?: AuthInstance;
};

const globalForAuth = globalThis as GlobalWithAuth;

/**
 * Returns the lazily initialized Better Auth singleton backed by PostgreSQL & Redis.
 */
export function getAuth(): AuthInstance {
  if (!globalForAuth.__betterAuth) {
    globalForAuth.__betterAuth = createAuthInstance();
  }
  return globalForAuth.__betterAuth;
}
