import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  REDIS_URL: z.string().min(1, "REDIS_URL is required"),
  S3_ENDPOINT: z.string().url("S3_ENDPOINT must be a valid URL"),
  S3_REGION: z.string().min(1).default("us-east-1"),
  S3_BUCKET: z.string().min(1).default("career-path-uploads"),
  S3_ACCESS_KEY: z.string().min(1, "S3_ACCESS_KEY is required"),
  S3_SECRET_KEY: z.string().min(1, "S3_SECRET_KEY is required"),
  BETTER_AUTH_SECRET: z.string().min(16, "BETTER_AUTH_SECRET must be at least 16 chars"),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL"),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional().default(""),
  KONNECT_API_KEY: z.string().optional().default(""),
  KONNECT_RECEIVER_WALLET_ID: z.string().optional().default(""),
  FLOUCI_APP_TOKEN: z.string().optional().default(""),
  FLOUCI_APP_SECRET: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default("onboarding@resend.dev"),
  OWNER_EMAIL: z.string().optional().default("gpt22376@gmail.com"),
  RAPIDAPI_KEY: z.string().optional().default(""),
  JSEARCH_MAX_RUNS_PER_MONTH: z.coerce.number().int().min(1).max(10000).default(45),
  JSEARCH_MIN_HOURS_BETWEEN_RUNS: z.coerce.number().min(0).max(720).default(24),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Parses and caches server environment variables using Zod.
 * Fails with a clear list of missing/invalid keys if misconfigured.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/**
 * Clears the cached environment object (intended for tests).
 */
export function resetEnvCache(): void {
  cachedEnv = null;
}
