import { and, count, desc, eq, isNotNull } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  companyProfiles,
  internships,
  opportunitySources,
} from "@/server/db/schema";

export type LiveHomeJob = {
  id: string;
  title: string;
  companyName: string;
  city: string;
  workMode: "onsite" | "hybrid" | "remote";
  category: string;
  externalUrl: string | null;
  sourceName: string;
  sourceKey: string;
  isTunisia: boolean;
  publishedAt: string | null;
};

export async function getLiveHomeOpportunities(limit = 6): Promise<{
  totalLiveJobs: number;
  jobs: LiveHomeJob[];
}> {
  try {
    const db = getDb();

    const [[countRow], rows] = await Promise.all([
      db
        .select({ value: count() })
        .from(internships)
        .where(and(eq(internships.isActive, true), isNotNull(internships.sourceId))),
      db
        .select({
          id: internships.id,
          title: internships.title,
          externalCompanyName: internships.externalCompanyName,
          companyName: companyProfiles.companyName,
          city: internships.city,
          workMode: internships.workMode,
          category: internships.category,
          externalUrl: internships.externalUrl,
          publishedAt: internships.publishedAt,
          sourceName: opportunitySources.name,
          sourceKey: opportunitySources.key,
        })
        .from(internships)
        .innerJoin(companyProfiles, eq(internships.companyId, companyProfiles.id))
        .innerJoin(opportunitySources, eq(internships.sourceId, opportunitySources.id))
        .where(and(eq(internships.isActive, true), isNotNull(internships.sourceId)))
        .orderBy(desc(internships.collectedAt))
        .limit(36),
    ]);

    const normalized: LiveHomeJob[] = rows.map((r) => {
      const cleanCity = (r.city || "Remote").split("•")[0]?.trim() || "Remote";
      const isTunisia =
        r.sourceKey === "jsearch" ||
        cleanCity.toLowerCase().includes("tunisi") ||
        cleanCity.toLowerCase().includes("tunis") ||
        cleanCity.includes("تونس");
      return {
        id: r.id,
        title: r.title,
        companyName: r.externalCompanyName || r.companyName,
        city: cleanCity,
        workMode: r.workMode,
        category: r.category,
        externalUrl: r.externalUrl,
        sourceName: r.sourceName.split("(")[0]?.trim() || r.sourceKey,
        sourceKey: r.sourceKey,
        isTunisia,
        publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
      };
    });

    // Put Tunisia (JSearch) listings first, then mix in global remote opportunities
    const tunisia = normalized.filter((j) => j.isTunisia);
    const remote = normalized.filter((j) => !j.isTunisia);
    const picked = [...tunisia.slice(0, 4), ...remote].slice(0, limit);

    return {
      totalLiveJobs: countRow?.value ?? picked.length,
      jobs: picked,
    };
  } catch {
    return { totalLiveJobs: 0, jobs: [] };
  }
}
