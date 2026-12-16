import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { fields } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";
import { invalidateCachePrefix } from "@/server/redis/cache";

const upsertFieldSchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  nameFr: z.string().trim().min(2),
  nameEn: z.string().trim().min(2),
  nameAr: z.string().trim().min(2),
  descriptionFr: z.string().trim().min(2),
  descriptionEn: z.string().trim().min(2),
  descriptionAr: z.string().trim().min(2),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(10),
});

const toggleFieldSchema = z.object({
  slug: z.string().trim().min(1),
  isActive: z.boolean(),
});

/**
 * Lists all fields (including inactive ones) for Admin management.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db.select().from(fields).orderBy(asc(fields.sortOrder));
    return NextResponse.json({ fields: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a career field and invalidates public field cache.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertFieldSchema.parse(await request.json());
    const db = getDb();

    const [field] = await db
      .insert(fields)
      .values(body)
      .onConflictDoUpdate({
        target: fields.slug,
        set: { ...body, updatedAt: new Date() },
      })
      .returning();

    await invalidateCachePrefix("fields:");
    return NextResponse.json({ field }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Toggles a field active/inactive (e.g. enabling Accounting).
 */
export async function PATCH(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = toggleFieldSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(fields)
      .set({ isActive: body.isActive, updatedAt: new Date() })
      .where(eq(fields.slug, body.slug))
      .returning();

    if (!updated) {
      throw new AppError(404, "FIELD_NOT_FOUND", `Field '${body.slug}' not found`);
    }

    await invalidateCachePrefix("fields:");
    return NextResponse.json({ field: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
