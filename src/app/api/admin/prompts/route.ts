import { asc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { aiPrompts } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

const upsertPromptSchema = z.object({
  key: z.string().trim().min(2).max(100),
  version: z.number().int().min(1),
  systemPrompt: z.string().trim().min(20).max(8000),
  rubricSchema: z.record(z.string(), z.unknown()),
  isActive: z.boolean().default(true),
});

/**
 * Lists AI grading and JD-mapping prompts for Admin quality control.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();
    const rows = await db.select().from(aiPrompts).orderBy(asc(aiPrompts.key));
    return NextResponse.json({ prompts: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Creates or updates a versioned AI prompt template.
 */
export async function PUT(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = upsertPromptSchema.parse(await request.json());
    const db = getDb();

    const [prompt] = await db
      .insert(aiPrompts)
      .values(body)
      .onConflictDoUpdate({
        target: aiPrompts.key,
        set: {
          version: body.version,
          systemPrompt: body.systemPrompt,
          rubricSchema: body.rubricSchema,
          isActive: body.isActive,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ prompt });
  } catch (error) {
    return handleApiError(error);
  }
}
