import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { generateStructuredJson } from "@/server/ai/provider";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { skills, studentProfiles, userSkillScores } from "@/server/db/schema";
import { handleApiError } from "@/server/http/errors";

const pitchSchema = z.object({
  jobTitle: z.string().trim().min(2).max(200),
  companyName: z.string().trim().min(1).max(160),
  jobDescription: z.string().trim().max(4000).optional(),
  locale: z.enum(["fr", "en", "ar"]).optional(),
});

const outputSchema = z.object({
  message: z.string().min(40).max(1200),
});

/**
 * Drafts a short, honest cover message strictly grounded in the student's real profile & skills.
 * Never invents experience, degrees, or skills.
 */
export async function POST(request: Request) {
  try {
    const { user } = await requireRole(["student"], request.headers);
    const body = pitchSchema.parse(await request.json());
    const locale = body.locale ?? user.preferredLocale ?? "en";
    const db = getDb();

    const [[profile], scoreRows] = await Promise.all([
      db
        .select()
        .from(studentProfiles)
        .where(eq(studentProfiles.userId, user.id))
        .limit(1),
      db
        .select({ nameEn: skills.nameEn, achievedLevel: userSkillScores.achievedLevel })
        .from(userSkillScores)
        .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
        .where(eq(userSkillScores.userId, user.id)),
    ]);

    const realSkills = scoreRows
      .filter((s) => s.achievedLevel >= 1)
      .map((s) => s.nameEn)
      .slice(0, 8);

    const langLabel =
      locale === "fr" ? "French" : locale === "ar" ? "Arabic" : "English";

    const aiResult = await generateStructuredJson({
      system: `You write concise, natural, human-sounding cover messages (4-6 sentences) in ${langLabel}. CRITICAL RULE: Never invent experience, degrees, companies, or skills that are not explicitly listed in the candidate facts.`,
      prompt: [
        `Role: ${body.jobTitle} at ${body.companyName}`,
        body.jobDescription ? `Job snippet: ${body.jobDescription.slice(0, 900)}` : "",
        `Candidate Name: ${user.name}`,
        profile?.diplomaTitle ? `Diploma: ${profile.diplomaTitle}` : "",
        profile?.university ? `University: ${profile.university}` : "",
        profile?.governorate ? `Location: ${profile.governorate}, Tunisia` : "",
        realSkills.length > 0 ? `Known Skills: ${realSkills.join(", ")}` : "",
        profile?.experiences?.length
          ? `Real Experiences: ${profile.experiences.map((e) => `${e.role} at ${e.company} (${e.duration})`).join("; ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      schema: outputSchema,
    });

    if (aiResult?.message) {
      return NextResponse.json({ message: aiResult.message, source: "ai" });
    }

    const skillsText =
      realSkills.length > 0 ? ` with hands-on exposure to ${realSkills.slice(0, 4).join(", ")}` : "";
    const eduText = profile?.diplomaTitle
      ? ` currently pursuing/holding ${profile.diplomaTitle}${profile.university ? ` at ${profile.university}` : ""}`
      : "";

    const fallback =
      locale === "fr"
        ? `Bonjour l'équipe ${body.companyName},\n\nJe vous écris pour exprimer mon intérêt pour le poste de ${body.jobTitle}. Je suis ${user.name}${eduText}${skillsText}. Je serais ravi(e) d'échanger sur la manière dont je peux contribuer concrètement à vos projets.\n\nCordialement,\n${user.name}`
        : locale === "ar"
          ? `مرحبًا فريق ${body.companyName}،\n\nأكتب لكم للتعبير عن اهتمامي بفرصة ${body.jobTitle}. أنا ${user.name}${skillsText}. يسعدني التواصل معكم ومناقشة كيف يمكنني المساهمة في مشاريعكم.\n\nمع التحية،\n${user.name}`
          : `Hello ${body.companyName} team,\n\nI am writing to express my interest in the ${body.jobTitle} role. I am ${user.name}${eduText}${skillsText}. I would love the chance to connect and share how I can contribute to your team.\n\nBest regards,\n${user.name}`;

    return NextResponse.json({ message: fallback, source: "template" });
  } catch (error) {
    return handleApiError(error);
  }
}
