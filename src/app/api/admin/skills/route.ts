import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { skills } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { invalidateCachePrefix } from "@/server/redis/cache";

const upsertSkillSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  category: z.enum(["technical", "tool", "language", "soft"]),
  nameFr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  nameAr: z.string().trim().min(2),
  descriptionFr: z.string().trim().min(2),
  descriptionEn: z.string().trim().min(2),
  descriptionAr: z.string().trim().min(2),
  escoUri: z.string().url().optional(),
  aliases: z.array(z.string().trim().min(1)).max(30).default([]),
  isActive: z.boolean().default(true),
});

/**
 * Lists all catalog skills for Admin CMS.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db.select().from(skills).orderBy(asc(skills.slug));
    return NextResponse.json({ skills: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a skill in the canonical catalog.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertSkillSchema.parse(await request.json());
    const db = getDb();

    const [skill] = await db
      .insert(skills)
      .values(body)
      .onConflictDoUpdate({
        target: skills.slug,
        set: { ...body, updatedAt: new Date() },
      })
      .returning();

    await invalidateCachePrefix("job:");
    return NextResponse.json({ skill }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
