import { Suspense } from "react";
import { and, desc, eq } from "drizzle-orm";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDb } from "@/server/db";
import {
  jobSimulations,
  mentorReviews,
  simulationSubmissions,
  skills,
  studentProfiles,
  userSkillScores,
  users,
} from "@/server/db/schema";
import { parseLocale, pickLocalized } from "@/server/i18n/locale";
import { computeStudentReadiness } from "@/server/services/readiness";

type ProofCardPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const ACADEMIC_LABELS: Record<string, string> = {
  bac: "Baccalauréat",
  l1: "Licence 1 (L1)",
  l2: "Licence 2 (L2)",
  l3: "Licence 3 (L3)",
  eng_1: "Engineering Yr 1",
  eng_2: "Engineering Yr 2",
  eng_3: "Engineering Yr 3",
  master_1: "Master 1",
  master_2: "Master 2",
  graduate: "Graduate",
};

/**
 * Public, shareable Skill Bridge Proof Card (`/p/[slug]`):
 * Designed for recruiters clicking a student's 1-line proof link.
 * Never exposes private email, phone, or CV file.
 */
async function PublicProofCardContent({
  params,
}: ProofCardPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = parseLocale(rawLocale);
  setRequestLocale(locale);

  const db = getDb();
  const [studentRow] = await db
    .select({
      userId: studentProfiles.userId,
      publicSlug: studentProfiles.publicSlug,
      isPublicProfile: studentProfiles.isPublicProfile,
      country: studentProfiles.country,
      city: studentProfiles.city,
      governorate: studentProfiles.governorate,
      university: studentProfiles.university,
      diplomaTitle: studentProfiles.diplomaTitle,
      academicLevel: studentProfiles.academicLevel,
      sivpEligible: studentProfiles.sivpEligible,
      workModePreference: studentProfiles.workModePreference,
      languages: studentProfiles.languages,
      githubUrl: studentProfiles.githubUrl,
      linkedinUrl: studentProfiles.linkedinUrl,
      name: users.name,
      isActive: users.isActive,
    })
    .from(studentProfiles)
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .where(eq(studentProfiles.publicSlug, slug))
    .limit(1);

  if (!studentRow || !studentRow.isPublicProfile || !studentRow.isActive) {
    notFound();
  }

  const [readiness, skillRows, approvedProjects, simBadges] = await Promise.all([
    computeStudentReadiness(studentRow.userId, locale),
    db
      .select({
        slug: skills.slug,
        nameFr: skills.nameFr,
        nameEn: skills.nameEn,
        nameAr: skills.nameAr,
        achievedLevel: userSkillScores.achievedLevel,
        scorePct: userSkillScores.scorePct,
        verificationStatus: userSkillScores.verificationStatus,
      })
      .from(userSkillScores)
      .innerJoin(skills, eq(userSkillScores.skillId, skills.id))
      .where(eq(userSkillScores.userId, studentRow.userId))
      .orderBy(desc(userSkillScores.achievedLevel)),
    db
      .select({
        projectTitle: mentorReviews.projectTitle,
        projectUrl: mentorReviews.projectUrl,
        awardedLevel: mentorReviews.awardedLevel,
        skillNameFr: skills.nameFr,
        skillNameEn: skills.nameEn,
        skillNameAr: skills.nameAr,
      })
      .from(mentorReviews)
      .innerJoin(skills, eq(mentorReviews.skillId, skills.id))
      .where(
        and(
          eq(mentorReviews.studentUserId, studentRow.userId),
          eq(mentorReviews.status, "approved")
        )
      ),
    db
      .select({ badgeLabel: jobSimulations.badgeLabel })
      .from(simulationSubmissions)
      .innerJoin(
        jobSimulations,
        eq(simulationSubmissions.simulationId, jobSimulations.id)
      )
      .where(
        and(
          eq(simulationSubmissions.studentUserId, studentRow.userId),
          eq(simulationSubmissions.badgeAwarded, true)
        )
      ),
  ]);

  const locationLabel = studentRow.governorate || studentRow.city || "Tunisia";
  const levelLabel =
    ACADEMIC_LABELS[studentRow.academicLevel] ?? studentRow.academicLevel;
  const verifiedCount = skillRows.filter(
    (s) => s.verificationStatus === "mentor_verified"
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] px-4 py-10 text-[#111315] sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Wordmark Strip */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-2xl font-bold lowercase tracking-[-0.03em] text-[#111315]"
          >
            skill<span className="text-[#0F766E]"> </span>bridge
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/35 bg-[#0F766E]/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Proof Card
          </span>
        </div>

        {/* Hero Identity Card */}
        <header className="rounded-2xl bg-[#111315] p-8 text-[#F8F7F4] shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#5EEAD4]">
                {readiness.dreamJob?.title ?? "Career Candidate"}
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold uppercase tracking-[-0.02em] sm:text-5xl">
                {studentRow.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#F8F7F4]/75">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  {locationLabel}, {studentRow.country}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#5EEAD4]" />
                  {studentRow.diplomaTitle || levelLabel}
                  {studentRow.university ? ` · ${studentRow.university}` : ""}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {studentRow.sivpEligible && (
                  <span className="rounded-full bg-[#0F766E] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    SIVP Eligible
                  </span>
                )}
                <span className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/85">
                  Work Mode: {studentRow.workModePreference}
                </span>
                {studentRow.languages?.slice(0, 4).map((l) => (
                  <span
                    key={l.code}
                    className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white/80"
                  >
                    {l.code.toUpperCase()} · {l.level}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-center">
              <p className="font-mono text-4xl font-bold text-[#5EEAD4]">
                {readiness.readinessPct}%
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
                Role Readiness
              </p>
              <p className="mt-2 font-mono text-[11px] text-white/60">
                {verifiedCount} verified · {approvedProjects.length} projects
              </p>
            </div>
          </div>

          {(studentRow.githubUrl || studentRow.linkedinUrl) && (
            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
              {studentRow.githubUrl && (
                <a
                  href={studentRow.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-[#5EEAD4] hover:text-[#5EEAD4]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {studentRow.linkedinUrl && (
                <a
                  href={studentRow.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-[#5EEAD4] hover:text-[#5EEAD4]"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </header>

        {/* Skills Breakdown */}
        <section className="rounded-2xl border border-[#111315]/15 bg-white p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            Verified & Assessed Skills
          </h2>
          {skillRows.length === 0 ? (
            <p className="mt-3 text-xs text-[#111315]/60">
              No skills added yet.
            </p>
          ) : (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {skillRows.map((s) => (
                <div
                  key={s.slug}
                  className="flex items-center justify-between rounded-lg border border-[#111315]/10 bg-[#F8F7F4] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#111315]">
                      {pickLocalized(s, "name", locale)}
                    </p>
                    <p className="font-mono text-[11px] text-[#111315]/55">
                      Level {s.achievedLevel}/5 · {s.scorePct}%
                    </p>
                  </div>
                  <span
                    className={
                      s.verificationStatus === "mentor_verified"
                        ? "inline-flex items-center gap-1 rounded-full bg-[#111315] px-2.5 py-1 text-[10px] font-bold uppercase text-white"
                        : "inline-flex items-center gap-1 rounded-full bg-[#0F766E]/15 px-2.5 py-1 text-[10px] font-bold uppercase text-[#0F766E]"
                    }
                  >
                    {s.verificationStatus === "mentor_verified" ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        AI-assessed
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Approved Projects + Badges */}
        {(approvedProjects.length > 0 || simBadges.length > 0) && (
          <div className="grid gap-6 md:grid-cols-2">
            {approvedProjects.length > 0 && (
              <section className="rounded-2xl border border-[#111315]/15 bg-white p-6">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  Approved Projects
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {approvedProjects.map((p, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#111315]/10 bg-[#F8F7F4] p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#111315]">{p.projectTitle}</p>
                        <p className="text-[11px] text-[#111315]/60">
                          {pickLocalized(
                            {
                              nameFr: p.skillNameFr,
                              nameEn: p.skillNameEn,
                              nameAr: p.skillNameAr,
                            },
                            "name",
                            locale
                          )}
                        </p>
                      </div>
                      {p.projectUrl && (
                        <a
                          href={p.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0F766E] hover:underline"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {simBadges.length > 0 && (
              <section className="rounded-2xl border border-[#111315]/15 bg-white p-6">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
                  Badges Earned
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {simBadges.map((b, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/35 bg-[#0F766E]/10 px-3 py-1.5 text-xs font-bold text-[#111315]"
                    >
                      <Award className="h-3.5 w-3.5 text-[#0F766E]" />
                      {b.badgeLabel}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Hiring Footer CTA */}
        <footer className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#111315]/15 bg-white px-6 py-5 text-xs text-[#111315]/70">
          <p>
            Private contact email and full CV remain protected until the candidate accepts an invitation.
          </p>
          <Link
            href="/signup?role=company"
            className="inline-flex min-h-9 items-center rounded-md bg-[#0F766E] px-4 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#111315]"
          >
            Hire via Skill Bridge
          </Link>
        </footer>
      </div>
    </div>
  );
}

export default function PublicProofCardPage({ params }: ProofCardPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] p-12 text-center text-xs font-bold uppercase tracking-widest text-[#111315]/60">
          Loading proof card...
        </div>
      }
    >
      <PublicProofCardContent params={params} />
    </Suspense>
  );
}
