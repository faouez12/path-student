import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { companyProfiles } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

const upsertCompanySchema = z.object({
  companyName: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  industry: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  website: z.string().url().optional(),
});

/**
 * Returns the authenticated company's profile.
 */
export async function GET(request: Request) {
  try {
    const { user } = await requireRole(["company"], request.headers);
    const db = getDb();
    const [profile] = await db
      .select()
      .from(companyProfiles)
      .where(eq(companyProfiles.userId, user.id))
      .limit(1);

    return NextResponse.json({ profile: profile ?? null });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates the authenticated company's profile.
 */
export async function PUT(request: Request) {
  try {
    const { user } = await requireRole(["company"], request.headers);
    const body = upsertCompanySchema.parse(await request.json());
    const db = getDb();

    const [profile] = await db
      .insert(companyProfiles)
      .values({
        userId: user.id,
        companyName: body.companyName,
        slug: body.slug,
        industry: body.industry,
        city: body.city,
        website: body.website ?? null,
      })
      .onConflictDoUpdate({
        target: companyProfiles.userId,
        set: {
          companyName: body.companyName,
          slug: body.slug,
          industry: body.industry,
          city: body.city,
          website: body.website ?? null,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ profile });
  } catch (error) {
    return handleApiError(error);
  }
}
