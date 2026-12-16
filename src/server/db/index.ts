import { sql } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres, { type Sql } from "postgres";
import * as schema from "@/server/db/schema";
import { getEnv } from "@/server/env";

export type Database = PostgresJsDatabase<typeof schema>;

type GlobalWithDb = typeof globalThis & {
  __pgClient?: Sql;
  __drizzleDb?: Database;
};

const globalForDb = globalThis as GlobalWithDb;

function createPostgresClient(): Sql {
  const { DATABASE_URL, NODE_ENV } = getEnv();
  return postgres(DATABASE_URL, {
    max: NODE_ENV === "production" ? 20 : 5,
    idle_timeout: 20,
    connect_timeout: 5,
  });
}

/**
 * Returns the singleton Drizzle ORM instance backed by self-hosted PostgreSQL.
 */
export function getDb(): Database {
  if (!globalForDb.__pgClient) {
    globalForDb.__pgClient = createPostgresClient();
  }
  if (!globalForDb.__drizzleDb) {
    globalForDb.__drizzleDb = drizzle(globalForDb.__pgClient, { schema });
  }
  return globalForDb.__drizzleDb;
}

/**
 * Verifies PostgreSQL connectivity with a lightweight SELECT 1 query.
 */
export async function checkPostgresHealth(): Promise<void> {
  await getDb().execute(sql`SELECT 1`);
}

/**
 * Closes the PostgreSQL connection pool cleanly (for scripts and tests).
 */
export async function closeDb(): Promise<void> {
  if (globalForDb.__pgClient) {
    await globalForDb.__pgClient.end();
    globalForDb.__pgClient = undefined;
    globalForDb.__drizzleDb = undefined;
  }
}
