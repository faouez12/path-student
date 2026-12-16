import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  universities,
  universityMemberships,
  users,
} from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const enrollSchema = z.object({
  universitySlug: z.string().trim().min(1).optional(),
  studentEmail: z.string().email(),
  cohortYear: z.string().trim().min(4).max(20).default("2026-2027"),
  department: z.string().trim().min(2).max(80).default("IT Management"),
});

/**
 * Enrolls a student into a university cohort within licensed seat capacity.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(
      ["university_admin", "admin"],
      request.headers
    );
    const body = enrollSchema.parse(await request.json());
    const db = getDb();

    const [university] = await db
      .select()
      .from(universities)
      .where(
        body.universitySlug
          ? eq(universities.slug, body.universitySlug)
          : eq(universities.adminUserId, user.id)
      )
      .limit(1);

    if (!university) {
      throw new AppError(404, "UNIVERSITY_NOT_FOUND", "University not found");
    }

    if (
      user.role === "university_admin" &&
      university.adminUserId !== user.id
    ) {
      throw new AppError(403, "FORBIDDEN", "Not admin for this university");
    }

    const [[seatCount], [student]] = await Promise.all([
      db
        .select({ value: count() })
        .from(universityMemberships)
        .where(eq(universityMemberships.universityId, university.id)),
      db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, body.studentEmail))
        .limit(1),
    ]);

    if (!student) {
      throw new AppError(
        404,
        "STUDENT_NOT_FOUND",
        `Student '${body.studentEmail}' not found`
      );
    }

    if (Number(seatCount?.value ?? 0) >= university.licenseSeats) {
      throw new AppError(
        409,
        "LICENSE_SEAT_LIMIT",
        "University license seat limit reached"
      );
    }

    const [membership] = await db
      .insert(universityMemberships)
      .values({
        universityId: university.id,
        studentUserId: student.id,
        cohortYear: body.cohortYear,
        department: body.department,
      })
      .onConflictDoUpdate({
        target: [
          universityMemberships.universityId,
          universityMemberships.studentUserId,
        ],
        set: {
          cohortYear: body.cohortYear,
          department: body.department,
        },
      })
      .returning();

    return NextResponse.json({ membership }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
