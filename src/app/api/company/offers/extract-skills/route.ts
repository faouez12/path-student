import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { handleApiError } from "@/server/http/errors";
import { mapJobDescriptionToSkills } from "@/server/services/jd-skill-mapper";

const extractSchema = z.object({
  description: z.string().trim().min(20).max(5000),
});

/**
 * Maps a raw company job/internship description into catalog skill suggestions.
 */
export async function POST(request: Request) {
  try {
    await requireRole(["company", "admin"], request.headers);
    const body = extractSchema.parse(await request.json());

    const result = await mapJobDescriptionToSkills(body.description);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
