import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { POST as syncCoursesRoute } from "@/app/api/admin/courses/sync/route";
import { POST as authPost } from "@/app/api/auth/[...all]/route";
import { GET as trackRedirect } from "@/app/api/courses/[id]/redirect/route";
import { GET as listCourses } from "@/app/api/courses/route";
import { closeDb, getDb } from "@/server/db";
import { courseClicks, courses, users } from "@/server/db/schema";
import { closeRedis } from "@/server/redis";
import {
  buildTrackedOutboundUrl,
  syncMicrosoftLearnModules,
  toSafeYouTubeEmbedUrl,
} from "@/server/services/course-sync";

describe("BE-801: External Formations Sync, Video Embeds & Click Tracking", () => {
  const createdCourseIds: string[] = [];
  const createdUserIds: string[] = [];

  afterAll(async () => {
    const db = getDb();
    for (const id of createdCourseIds) {
      await db.delete(courses).where(eq(courses.id, id));
    }
    for (const userId of createdUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    await Promise.all([closeDb(), closeRedis()]);
  });

  it("normalizes YouTube URLs to privacy-enhanced embeds and builds affiliate URLs", () => {
    expect(
      toSafeYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(toSafeYouTubeEmbedUrl("https://youtu.be/abc123XYZ00")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123XYZ00"
    );
    expect(
      buildTrackedOutboundUrl("https://www.udemy.com/course/react-ts/", "path_tn")
    ).toBe("https://www.udemy.com/course/react-ts/?ref=path_tn");
  });

  it("syncs Microsoft Learn modules idempotently and tracks outbound clicks", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          modules: [
            {
              uid: "learn.powerbi.test-module-1",
              title: "Build interactive Power BI dashboards",
              summary: "Learn DAX and data modeling in Power BI.",
              url: "https://learn.microsoft.com/en-us/training/modules/test-1/",
              icon_url: "https://learn.microsoft.com/media/test.svg",
              duration_in_minutes: 90,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );

    const synced1 = await syncMicrosoftLearnModules({
      skillSlug: "power-bi",
      query: "power bi",
      limit: 3,
      fetcher: mockFetch,
    });
    const synced2 = await syncMicrosoftLearnModules({
      skillSlug: "power-bi",
      query: "power bi",
      limit: 3,
      fetcher: mockFetch,
    });

    expect(synced1).toHaveLength(1);
    expect(synced2[0].id).toBe(synced1[0].id);
    createdCourseIds.push(synced1[0].id);

    // Admin batch-imports a YouTube video + Udemy affiliate course
    const adminEmail = `b801-admin-${randomUUID()}@test.tn`;
    const signUp = await authPost(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.8.1",
        },
        body: JSON.stringify({
          name: "B801 Admin",
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const { user } = (await signUp.json()) as { user: { id: string } };
    createdUserIds.push(user.id);
    const db = getDb();
    await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));

    const signIn = await authPost(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "10.0.8.2",
        },
        body: JSON.stringify({
          email: adminEmail,
          password: "StrongPassword123!",
        }),
      })
    );
    const adminCookie = signIn.headers.get("set-cookie")!.split(";")[0];

    const batchRes = await syncCoursesRoute(
      new Request("http://localhost:3000/api/admin/courses/sync", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: adminCookie },
        body: JSON.stringify({
          mode: "batch_import",
          courses: [
            {
              skillSlug: "react-ts",
              sourceType: "youtube",
              externalId: "yt_react_ts_intro",
              title: "React + TypeScript Crash Course",
              provider: "YouTube",
              url: "https://www.youtube.com/watch?v=SqcY0GlETPk",
              durationWeeks: 1,
              isFree: true,
              language: "en",
            },
            {
              skillSlug: "excel-modeling",
              sourceType: "udemy",
              externalId: "udemy_excel_pro",
              title: "Financial Modeling in Excel",
              provider: "Udemy",
              url: "https://www.udemy.com/course/excel-modeling-pro/",
              affiliateTag: "careerpath_tn",
              format: "certificate",
              durationWeeks: 4,
              isFree: false,
              priceTnd: 45,
              language: "fr",
            },
          ],
        }),
      })
    );
    expect(batchRes.status).toBe(200);
    const batchBody = (await batchRes.json()) as {
      courses: Array<{ id: string }>;
    };
    for (const c of batchBody.courses) {
      createdCourseIds.push(c.id);
    }

    // Public catalog lists YouTube embedUrl
    const ytRes = await listCourses(
      new Request("http://localhost:3000/api/courses?source=youtube&skill=react-ts")
    );
    expect(ytRes.status).toBe(200);
    const ytBody = (await ytRes.json()) as {
      courses: Array<{ embedUrl: string | null }>;
    };
    expect(ytBody.courses[0].embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/SqcY0GlETPk"
    );

    // Tracked affiliate redirect logs course_clicks and returns tagged URL
    const udemyCourseId = batchBody.courses[1].id;
    const redirectRes = await trackRedirect(
      new Request(
        `http://localhost:3000/api/courses/${udemyCourseId}/redirect?mode=json&screen=roadmap`,
        { headers: { cookie: adminCookie } }
      ),
      { params: Promise.resolve({ id: udemyCourseId }) }
    );
    expect(redirectRes.status).toBe(200);
    const redirectBody = (await redirectRes.json()) as { redirectUrl: string };
    expect(redirectBody.redirectUrl).toContain("ref=careerpath_tn");

    const clicks = await db
      .select()
      .from(courseClicks)
      .where(eq(courseClicks.courseId, udemyCourseId));
    expect(clicks).toHaveLength(1);
  });
});
