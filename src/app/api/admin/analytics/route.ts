import { count, desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import {
  analyticsEvents,
  applications,
  companyInvoices,
  internships,
  jobs,
  paymentTransactions,
  questAttempts,
  studentProfiles,
  users,
} from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

/**
 * Returns platform-wide funnel drop-off, popular dream jobs, hire rate, and TND revenue.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();

    const [
      roleCounts,
      [questCount],
      [internshipCount],
      [appCount],
      [hiredCount],
      [tndPayments],
      [b2bInvoices],
      popularJobs,
      funnelDropOff,
    ] = await Promise.all([
      db
        .select({ role: users.role, count: count() })
        .from(users)
        .groupBy(users.role),
      db
        .select({ value: count() })
        .from(questAttempts)
        .where(eq(questAttempts.status, "submitted")),
      db.select({ value: count() }).from(internships),
      db.select({ value: count() }).from(applications),
      db
        .select({ value: count() })
        .from(applications)
        .where(eq(applications.stage, "hired")),
      db
        .select({
          totalMillimes: sql<number>`coalesce(sum(${paymentTransactions.amountMillimes}), 0)`,
        })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.status, "completed")),
      db
        .select({
          totalMillimes: sql<number>`coalesce(sum(${companyInvoices.amountMillimes}), 0)`,
        })
        .from(companyInvoices)
        .where(eq(companyInvoices.status, "paid")),
      db
        .select({
          slug: jobs.slug,
          titleEn: jobs.titleEn,
          studentsCount: count(studentProfiles.userId),
        })
        .from(studentProfiles)
        .innerJoin(jobs, eq(studentProfiles.dreamJobId, jobs.id))
        .groupBy(jobs.id)
        .orderBy(desc(count(studentProfiles.userId)))
        .limit(5),
      db
        .select({
          screen: analyticsEvents.screen,
          eventName: analyticsEvents.eventName,
          count: count(),
        })
        .from(analyticsEvents)
        .groupBy(analyticsEvents.screen, analyticsEvents.eventName)
        .orderBy(desc(count()))
        .limit(20),
    ]);

    const rolesMap = Object.fromEntries(
      roleCounts.map((r) => [r.role, Number(r.count)])
    );
    const totalApps = Number(appCount?.value ?? 0);
    const totalHires = Number(hiredCount?.value ?? 0);
    const hireRatePct =
      totalApps > 0 ? Number(((totalHires / totalApps) * 100).toFixed(1)) : 0;

    return NextResponse.json({
      totals: {
        students: rolesMap.student ?? 0,
        companies: rolesMap.company ?? 0,
        mentors: rolesMap.mentor ?? 0,
        admins: rolesMap.admin ?? 0,
        questsSubmitted: Number(questCount?.value ?? 0),
        internships: Number(internshipCount?.value ?? 0),
        applications: totalApps,
        hires: totalHires,
      },
      hireRatePct,
      revenueMillimes: {
        studentAndSponsoredTnd: Number(tndPayments?.totalMillimes ?? 0),
        companyPlacementPaidTnd: Number(b2bInvoices?.totalMillimes ?? 0),
      },
      popularJobs: popularJobs.map((j) => ({
        slug: j.slug,
        title: j.titleEn,
        studentsCount: Number(j.studentsCount),
      })),
      funnelDropOff: funnelDropOff.map((f) => ({
        screen: f.screen,
        eventName: f.eventName,
        count: Number(f.count),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
