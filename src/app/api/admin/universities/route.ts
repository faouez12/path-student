import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { universities, users } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const upsertUniversitySchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  city: z.string().trim().min(2).max(80),
  adminEmail: z.string().email().optional(),
  licenseSeats: z.number().int().min(10).max(50000).default(200),
});

/**
 * Lists institutional university partners for Admin management.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db
      .select()
      .from(universities)
      .orderBy(asc(universities.name));
    return NextResponse.json({ universities: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a university license and optionally assigns a university_admin by email.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertUniversitySchema.parse(await request.json());
    const db = getDb();

    let adminUserId: string | null = null;
    if (body.adminEmail) {
      const [u] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, body.adminEmail))
        .limit(1);
      if (!u) {
        throw new AppError(
          404,
          "ADMIN_USER_NOT_FOUND",
          `No user found for email '${body.adminEmail}'`
        );
      }
      adminUserId = u.id;
      await db
        .update(users)
        .set({ role: "university_admin", updatedAt: new Date() })
        .where(eq(users.id, u.id));
    }

    const [university] = await db
      .insert(universities)
      .values({
        name: body.name,
        slug: body.slug,
        city: body.city,
        adminUserId,
        licenseSeats: body.licenseSeats,
      })
      .onConflictDoUpdate({
        target: universities.slug,
        set: {
          name: body.name,
          city: body.city,
          ...(adminUserId ? { adminUserId } : {}),
          licenseSeats: body.licenseSeats,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ university }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
