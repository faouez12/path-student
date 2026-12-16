import { NextResponse } from "next/server";
import { z } from "zod";
import { getOptionalAuth } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { analyticsEvents } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";
import { getClientIp } from "@/server/http/request";
import { enforceRateLimit, RATE_LIMIT_RULES } from "@/server/redis/rate-limit";

const trackEventSchema = z.object({
  eventName: z.string().trim().min(2).max(80),
  screen: z.string().trim().min(1).max(80),
  sessionId: z.string().trim().max(120).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});

/**
 * Records funnel & screen drop-off events from Visitor and authenticated flows.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    await enforceRateLimit(`analytics:${ip}`, RATE_LIMIT_RULES.API_GENERAL);

    const auth = await getOptionalAuth(request.headers);
    const body = trackEventSchema.parse(await request.json());
    const db = getDb();

    const [created] = await db
      .insert(analyticsEvents)
      .values({
        userId: auth?.user.id ?? null,
        sessionId: body.sessionId ?? auth?.sessionId ?? null,
        eventName: body.eventName,
        screen: body.screen,
        properties: body.properties ?? {},
      })
      .returning({ id: analyticsEvents.id });

    return NextResponse.json({ eventId: created.id }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
