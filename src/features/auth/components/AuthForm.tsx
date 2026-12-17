"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileUp,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient, signIn, signOut, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { AuthCopy } from "../copy";

type SignupRoleTab = "student" | "mentor" | "company";

function resolveDashboardTarget(role: string | undefined, isSignup: boolean): string {
  if (role === "admin") return "/admin";
  if (role === "company") return "/company";
  if (role === "mentor") return "/mentor";
  return isSignup ? "/onboarding" : "/dashboard";
}

/**
 * Skørd-styled authentication card supporting:
 * - Student Google OAuth + Email/Password
 * - Mentor Diploma Upload Application (pending Owner email approval)
 * - Company Simple Partner Request (pending Owner email approval)
 */
export function AuthForm({
  mode,
  locale,
  copy,
}: {
  mode: "login" | "signup";
  locale: SupportedLocale;
  copy: AuthCopy;
}) {
  const isSignup = mode === "signup";
  const router = useRouter();

  const [roleTab, setRoleTab] = useState<SignupRoleTab>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Mentor fields
  const [headline, setHeadline] = useState("");
  const [yearsExperience, setYearsExperience] = useState("3");
  const [specialties, setSpecialties] = useState("React, TypeScript, Node.js");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experienceNote, setExperienceNote] = useState("");
  const [diplomaFiles, setDiplomaFiles] = useState<File[]>([]);

  // Company fields
  const [companyName, setCompanyName] = useState("");
  const [city, setCity] = useState("Tunis");
  const [industry, setIndustry] = useState("Technology");
  const [companyMessage, setCompanyMessage] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingSuccess, setPendingSuccess] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage(copy.errorPasswordMin);
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) {
        if (roleTab === "student") {
          const result = await signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            preferredLocale: locale,
          });

          if (result.error) {
            setErrorMessage(result.error.message || copy.errorGeneric);
            setSubmitting(false);
            return;
          }

          router.push("/onboarding");
          router.refresh();
          return;
        }

        // Mentor or Company application -> pending Owner approval + MinIO diploma proofs + email
        const formData = new FormData();
        formData.append("applicationType", roleTab);
        formData.append("name", name.trim());
        formData.append("email", email.trim());
        formData.append("password", password);
        formData.append("preferredLocale", locale);

        if (roleTab === "mentor") {
          formData.append("headline", headline.trim());
          formData.append("yearsExperience", yearsExperience || "2");
          formData.append("specialties", specialties.trim());
          if (portfolioUrl.trim()) formData.append("portfolioUrl", portfolioUrl.trim());
          if (experienceNote.trim()) {
            formData.append("experienceNote", experienceNote.trim());
          }
          for (const file of diplomaFiles) {
            formData.append("diplomaFiles", file);
          }
        } else {
          formData.append("companyName", companyName.trim());
          formData.append("city", city.trim());
          formData.append("industry", industry.trim());
          if (companyMessage.trim()) {
            formData.append("applicationMessage", companyMessage.trim());
          }
        }

        const response = await fetch("/api/auth/apply-partner", {
          method: "POST",
          body: formData,
        });
        const json = (await response.json()) as {
          error?: { message?: string };
          message?: string;
        };

        if (!response.ok) {
          setErrorMessage(
            json.error?.message ?? json.message ?? copy.errorGeneric
          );
          setSubmitting(false);
          return;
        }

        setPendingSuccess(true);
        setSubmitting(false);
        return;
      }

      // Sign in
      const result = await signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setErrorMessage(result.error.message || copy.errorGeneric);
        setSubmitting(false);
        return;
      }

      const sessionRes = await authClient.getSession();
      const signedUser = sessionRes.data?.user as
        | { role?: string; isActive?: boolean }
        | undefined;

      if (signedUser?.isActive === false) {
        await signOut();
        setErrorMessage(copy.pendingAccountError);
        setSubmitting(false);
        return;
      }

      if (signedUser?.role === "student" || !signedUser?.role) {
        try {
          const obRes = await fetch(`/api/student/onboarding?locale=${locale}`, {
            credentials: "include",
          });
          if (obRes.ok) {
            const obJson = (await obRes.json()) as {
              profile?: { onboardingCompleted?: boolean; dreamJobId?: string | null } | null;
            };
            const completed =
              Boolean(obJson.profile?.onboardingCompleted) &&
              Boolean(obJson.profile?.dreamJobId);
            router.push(completed ? "/dashboard" : "/onboarding");
            router.refresh();
            return;
          }
        } catch {
          // Fallback to dashboard below
        }
      }

      router.push(resolveDashboardTarget(signedUser?.role, false));
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message ? error.message : copy.errorGeneric
      );
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const callbackURL = `/${locale}${isSignup ? "/onboarding" : "/dashboard"}`;
      const result = await signIn.social({
        provider: "google",
        callbackURL,
      });
      if (result?.error) {
        setErrorMessage(result.error.message || copy.errorGoogle);
        setSubmitting(false);
      }
    } catch {
      setErrorMessage(copy.errorGoogle);
      setSubmitting(false);
    }
  }

  if (pendingSuccess) {
    return (
      <div className="mx-auto max-w-2xl border border-[#141210]/20 bg-[#FCF9F0] p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#957D83]" aria-hidden="true" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#141210]">
          {copy.pendingTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#141210]/75">
          {copy.pendingDesc}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center bg-[#141210] px-6 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#957D83]"
        >
          PathStudent Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="border border-[#141210]/15 bg-[#FCF9F0] p-6 sm:p-8 lg:col-span-8">
          <div className="inline-flex items-center gap-2 border border-[#141210]/15 bg-[#F6F2E5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#957D83]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#141210] sm:text-5xl">
            {isSignup ? copy.signupTitle : copy.loginTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#141210]/75">
            {isSignup ? copy.signupSubtitle : copy.loginSubtitle}
          </p>

          {/* 3-Mode Selector ONLY on Signup */}
          {isSignup && (
            <div className="mt-6 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "student", label: copy.tabStudent, icon: User },
                  { id: "mentor", label: copy.tabMentor, icon: GraduationCap },
                  { id: "company", label: copy.tabCompany, icon: Building2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = roleTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRoleTab(tab.id);
                      setErrorMessage(null);
                    }}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border px-2 text-xs font-bold uppercase tracking-wider transition-colors",
                      active
                        ? "border-[#141210] bg-[#141210] text-[#F6F2E5]"
                        : "border-[#141210]/20 bg-[#F6F2E5] text-[#141210] hover:border-[#141210]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
            >
              {errorMessage}
            </div>
          )}

          {/* Google OAuth shown cleanly for Students */}
          {(!isSignup || roleTab === "student") && (
            <div className="mt-6">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submitting}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 border border-[#141210]/25 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#141210] transition-colors hover:border-[#141210] disabled:opacity-60"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{copy.googleCta}</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#141210]/15" />
                <span className="text-[11px] font-bold uppercase text-[#957D83]">
                  {copy.orDivider}
                </span>
                <div className="h-px flex-1 bg-[#141210]/15" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                >
                  {copy.nameLabel}
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#957D83]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.namePlaceholder}
                    className="min-h-11 w-full border border-[#141210]/20 bg-white pe-3 ps-10 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#141210] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
              >
                {copy.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#957D83]"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={copy.emailPlaceholder}
                  className="min-h-11 w-full border border-[#141210]/20 bg-white pe-3 ps-10 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#141210] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
              >
                {copy.passwordLabel}
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#957D83]"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="min-h-11 w-full border border-[#141210]/20 bg-white pe-3 ps-10 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#141210] focus:outline-none"
                />
              </div>
            </div>

            {/* MENTOR EXTRA CREDENTIAL & DIPLOMA FIELDS */}
            {isSignup && roleTab === "mentor" && (
              <div className="space-y-4 border-t border-[#141210]/15 pt-4">
                <div>
                  <label
                    htmlFor="mentor-headline"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                  >
                    {copy.mentorHeadlineLabel}
                  </label>
                  <input
                    id="mentor-headline"
                    type="text"
                    required
                    minLength={3}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={copy.mentorHeadlinePlaceholder}
                    className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="mentor-years"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                    >
                      {copy.mentorYearsLabel}
                    </label>
                    <input
                      id="mentor-years"
                      type="number"
                      min={0}
                      max={60}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="mentor-portfolio"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                    >
                      {copy.mentorPortfolioLabel}
                    </label>
                    <input
                      id="mentor-portfolio"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="mentor-specialties"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                  >
                    {copy.mentorSpecialtiesLabel}
                  </label>
                  <input
                    id="mentor-specialties"
                    type="text"
                    value={specialties}
                    onChange={(e) => setSpecialties(e.target.value)}
                    placeholder={copy.mentorSpecialtiesPlaceholder}
                    className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mentor-diplomas"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#957D83]"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.mentorDiplomaLabel}</span>
                  </label>
                  <input
                    id="mentor-diplomas"
                    type="file"
                    required
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) =>
                      setDiplomaFiles(Array.from(e.target.files ?? []))
                    }
                    className="block w-full border border-dashed border-[#141210]/30 bg-white p-3 text-xs text-[#141210] file:me-3 file:border-0 file:bg-[#141210] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#F6F2E5]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mentor-note"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                  >
                    {copy.mentorNoteLabel}
                  </label>
                  <textarea
                    id="mentor-note"
                    rows={2}
                    value={experienceNote}
                    onChange={(e) => setExperienceNote(e.target.value)}
                    className="w-full border border-[#141210]/20 bg-white p-3 text-sm text-[#141210]"
                  />
                </div>
              </div>
            )}

            {/* COMPANY SIMPLE FORM WITH OPTIONAL MESSAGE */}
            {isSignup && roleTab === "company" && (
              <div className="space-y-4 border-t border-[#141210]/15 pt-4">
                <div>
                  <label
                    htmlFor="company-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                  >
                    {copy.companyNameLabel}
                  </label>
                  <input
                    id="company-name"
                    type="text"
                    required
                    minLength={2}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={copy.companyNamePlaceholder}
                    className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="company-city"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                    >
                      {copy.companyCityLabel}
                    </label>
                    <input
                      id="company-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="company-industry"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                    >
                      {copy.companyIndustryLabel}
                    </label>
                    <input
                      id="company-industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="min-h-11 w-full border border-[#141210]/20 bg-white px-3 text-sm text-[#141210]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="company-message"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#141210]/80"
                  >
                    {copy.companyMsgLabel}
                  </label>
                  <textarea
                    id="company-message"
                    rows={3}
                    value={companyMessage}
                    onChange={(e) => setCompanyMessage(e.target.value)}
                    className="w-full border border-[#141210]/20 bg-white p-3 text-sm text-[#141210]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 bg-[#141210] px-5 text-xs font-bold uppercase tracking-[0.08em] text-[#F6F2E5] transition-colors hover:bg-[#957D83] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? isSignup
                    ? copy.signupLoading
                    : copy.loginLoading
                  : !isSignup
                    ? copy.loginCta
                    : roleTab === "mentor"
                      ? copy.mentorSubmitBtn
                      : roleTab === "company"
                        ? copy.companySubmitBtn
                        : copy.signupCta}
              </span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#141210]/70">
            {isSignup ? copy.hasAccount : copy.noAccount}{" "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-bold text-[#141210] underline underline-offset-4 hover:text-[#957D83]"
            >
              {isSignup ? copy.signInLink : copy.createAccountLink}
            </Link>
          </p>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-[#141210]/15 bg-[#957D83] p-6 text-[#F6F2E5]">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.partnerNoticeTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#F6F2E5]/90">
              {copy.partnerNoticeDesc}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/partners"
                className="inline-flex min-h-9 items-center border border-[#F6F2E5]/50 px-3 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#F6F2E5] hover:text-[#141210]"
              >
                {copy.partnersLink}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-9 items-center border border-[#F6F2E5]/50 px-3 text-xs font-bold uppercase tracking-wider text-[#F6F2E5] hover:bg-[#F6F2E5] hover:text-[#141210]"
              >
                {copy.pricingLink}
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
