"use client";

/*
 * From Uiverse.io by micaelgomestavares - https://uiverse.io/micaelgomestavares/dull-walrus-66
 * MIT License, Copyright (c) JohnnyCSilva, JohnnyCSilva (João Silva), micaelgomestavares (Micael G. Tavares)
 * Adapted & themed to PathStudent Skørd palette (Google OAuth + Student / Mentor / Company flows).
 */

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  EyeOff,
  FileUp,
  GraduationCap,
  Sparkles,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient, signIn, signOut, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { AuthCopy } from "../copy";
import styles from "./AuthForm.module.css";

type SignupRoleTab = "student" | "mentor" | "company";

function resolveDashboardTarget(role: string | undefined, isSignup: boolean): string {
  if (role === "admin") return "/admin/users";
  if (role === "company") return "/company";
  if (role === "mentor") return "/mentor";
  if (role === "university_admin") return "/university";
  return isSignup ? "/welcome" : "/dashboard";
}

/**
 * Skørd-themed authentication form adapted from Uiverse (dull-walrus-66):
 * - Google OAuth + Email/Password (Apple intentionally omitted per project configuration)
 * - Working show/hide password eye toggle
 * - Student / Mentor (diploma upload) / Company application switcher on signup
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
  const [showPassword, setShowPassword] = useState(false);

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

          router.push("/welcome");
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
      const callbackURL = `/${locale}${isSignup ? "/welcome" : "/dashboard"}`;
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
      <div className="mx-auto max-w-2xl border border-[#111315]/20 bg-[#FFFFFF] p-8 text-center rounded-[20px]">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#0F766E]" aria-hidden="true" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase text-[#111315]">
          {copy.pendingTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#111315]/75">
          {copy.pendingDesc}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-[10px] bg-[#111315] px-6 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#0F766E]"
        >
          PathStudent Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className={styles.form}>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#111315]/15 bg-[#F8F7F4] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.badge}</span>
              </div>

              <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#111315] sm:text-4xl">
                {isSignup ? copy.signupTitle : copy.loginTitle}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#111315]/75">
                {isSignup ? copy.signupSubtitle : copy.loginSubtitle}
              </p>
            </div>

            {/* 3-Mode Selector ONLY on Signup */}
            {isSignup && (
              <div className="mt-1 grid grid-cols-3 gap-2">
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
                        "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border px-2 text-xs font-bold uppercase tracking-wider transition-colors",
                        active
                          ? "border-[#111315] bg-[#111315] text-[#F8F7F4]"
                          : "border-[#111315]/20 bg-[#F8F7F4] text-[#111315] hover:border-[#0F766E]"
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
                className="rounded-[10px] border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
              >
                {errorMessage}
              </div>
            )}

            {isSignup && (
              <div className={styles.flexColumn}>
                <label htmlFor="auth-name">{copy.nameLabel}</label>
                <div className={styles.inputForm}>
                  <User className="h-5 w-5 shrink-0" aria-hidden="true" />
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
                    className={styles.input}
                  />
                </div>
              </div>
            )}

            <div className={styles.flexColumn}>
              <label htmlFor="auth-email">{copy.emailLabel}</label>
              <div className={styles.inputForm}>
                <svg
                  height="20"
                  viewBox="0 0 32 32"
                  width="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="m30.853 13.87a15 15 0 0 0 -29.729 4.082 15.1 15.1 0 0 0 12.876 12.918 15.6 15.6 0 0 0 2.016.13 14.85 14.85 0 0 0 7.715-2.145 1 1 0 1 0 -1.031-1.711 13.007 13.007 0 1 1 5.458-6.529 2.149 2.149 0 0 1 -4.158-.759v-10.856a1 1 0 0 0 -2 0v1.726a8 8 0 1 0 .2 10.325 4.135 4.135 0 0 0 7.83.274 15.2 15.2 0 0 0 .823-7.455zm-14.853 8.13a6 6 0 1 1 6-6 6.006 6.006 0 0 1 -6 6z" />
                </svg>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={copy.emailPlaceholder}
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.flexColumn}>
              <label htmlFor="auth-password">{copy.passwordLabel}</label>
              <div className={styles.inputForm}>
                <svg
                  height="20"
                  viewBox="-64 0 512 512"
                  width="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="m336 512h-288c-26.453125 0-48-21.523438-48-48v-224c0-26.476562 21.546875-48 48-48h288c26.453125 0 48 21.523438 48 48v224c0 26.476562-21.546875 48-48 48zm-288-288c-8.8125 0-16 7.167969-16 16v224c0 8.832031 7.1875 16 16 16h288c8.8125 0 16-7.167969 16-16v-224c0-8.832031-7.1875-16-16-16zm0 0" />
                  <path d="m304 224c-8.832031 0-16-7.167969-16-16v-80c0-52.929688-43.070312-96-96-96s-96 43.070312-96 96v80c0 8.832031-7.167969 16-16 16s-16-7.167969-16-16v-80c0-70.59375 57.40625-128 128-128s128 57.40625 128 128v80c0 8.832031-7.167969 16-16 16zm0 0" />
                </svg>
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className={styles.input}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={styles.eyeToggle}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <svg
                      viewBox="0 0 576 512"
                      height="1em"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M288 32c-80.8 0-145.5 36.8-192.6 80.6C48.6 156 17.3 208 2.5 243.7c-3.3 7.9-3.3 16.7 0 24.6C17.3 304 48.6 356 95.4 399.4C142.5 443.2 207.2 480 288 480s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C433.5 68.8 368.8 32 288 32zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64c-7.1 0-13.9-1.2-20.3-3.3c-5.5-1.8-11.9 1.6-11.7 7.4c.3 6.9 1.3 13.8 3.2 20.7c13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {!isSignup && (
              <div className={styles.flexRow}>
                <label className={styles.rememberLabel}>
                  <input type="checkbox" className="h-4 w-4 accent-[#0F766E]" />
                  <span>Remember me</span>
                </label>
                <Link href="/signup" className={styles.accentSpan}>
                  {copy.createAccountLink}
                </Link>
              </div>
            )}

            {/* MENTOR EXTRA CREDENTIAL & DIPLOMA FIELDS */}
            {isSignup && roleTab === "mentor" && (
              <div className="space-y-4 border-t border-[#111315]/15 pt-4">
                <div className={styles.flexColumn}>
                  <label htmlFor="mentor-headline">{copy.mentorHeadlineLabel}</label>
                  <input
                    id="mentor-headline"
                    type="text"
                    required
                    minLength={3}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={copy.mentorHeadlinePlaceholder}
                    className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className={styles.flexColumn}>
                    <label htmlFor="mentor-years">{copy.mentorYearsLabel}</label>
                    <input
                      id="mentor-years"
                      type="number"
                      min={0}
                      max={60}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className={styles.flexColumn}>
                    <label htmlFor="mentor-portfolio">
                      {copy.mentorPortfolioLabel}
                    </label>
                    <input
                      id="mentor-portfolio"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className={styles.flexColumn}>
                  <label htmlFor="mentor-specialties">
                    {copy.mentorSpecialtiesLabel}
                  </label>
                  <input
                    id="mentor-specialties"
                    type="text"
                    value={specialties}
                    onChange={(e) => setSpecialties(e.target.value)}
                    placeholder={copy.mentorSpecialtiesPlaceholder}
                    className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div className={styles.flexColumn}>
                  <label
                    htmlFor="mentor-diplomas"
                    className="!text-[#0F766E] flex items-center gap-1.5"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.mentorDiplomaLabel} (optional if portfolio/note provided)</span>
                  </label>
                  <input
                    id="mentor-diplomas"
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={(e) =>
                      setDiplomaFiles(Array.from(e.target.files ?? []))
                    }
                    className="block w-full rounded-[10px] border border-dashed border-[#0F766E] bg-white p-3 text-xs text-[#111315] file:me-3 file:rounded-[8px] file:border-0 file:bg-[#111315] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#F8F7F4]"
                  />
                </div>

                <div className={styles.flexColumn}>
                  <label htmlFor="mentor-note">{copy.mentorNoteLabel}</label>
                  <textarea
                    id="mentor-note"
                    rows={2}
                    value={experienceNote}
                    onChange={(e) => setExperienceNote(e.target.value)}
                    className="w-full rounded-[10px] border border-[#111315]/16 bg-white p-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* COMPANY SIMPLE FORM WITH OPTIONAL MESSAGE */}
            {isSignup && roleTab === "company" && (
              <div className="space-y-4 border-t border-[#111315]/15 pt-4">
                <div className={styles.flexColumn}>
                  <label htmlFor="company-name">{copy.companyNameLabel}</label>
                  <input
                    id="company-name"
                    type="text"
                    required
                    minLength={2}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={copy.companyNamePlaceholder}
                    className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className={styles.flexColumn}>
                    <label htmlFor="company-city">{copy.companyCityLabel}</label>
                    <input
                      id="company-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                  <div className={styles.flexColumn}>
                    <label htmlFor="company-industry">
                      {copy.companyIndustryLabel}
                    </label>
                    <input
                      id="company-industry"
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="h-12 w-full rounded-[10px] border border-[#111315]/16 bg-white px-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className={styles.flexColumn}>
                  <label htmlFor="company-message">{copy.companyMsgLabel}</label>
                  <textarea
                    id="company-message"
                    rows={3}
                    value={companyMessage}
                    onChange={(e) => setCompanyMessage(e.target.value)}
                    className="w-full rounded-[10px] border border-[#111315]/16 bg-white p-3 text-sm text-[#111315] focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={styles.buttonSubmit}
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

            <p className={styles.switchPrompt}>
              {isSignup ? copy.hasAccount : copy.noAccount}{" "}
              <Link
                href={isSignup ? "/login" : "/signup"}
                className={styles.accentSpan}
              >
                {isSignup ? copy.signInLink : copy.createAccountLink}
              </Link>
            </p>

            {/* Google OAuth Only (Uiverse .btn pattern — Apple omitted) */}
            {(!isSignup || roleTab === "student") && (
              <>
                <div className={styles.dividerRow}>
                  <div className={styles.dividerLine} />
                  <span className={styles.dividerLabel}>{copy.orDivider}</span>
                  <div className={styles.dividerLine} />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={submitting}
                  className={styles.googleBtn}
                >
                  <svg width="20" viewBox="0 0 512 512" aria-hidden="true">
                    <path
                      fill="#FBBB00"
                      d="M113.47,309.408L95.648,375.94l-65.139,1.378C11.042,341.211,0,299.9,0,256 c0-42.451,10.324-82.483,28.624-117.732h0.014l57.992,10.632l25.404,57.644c-5.317,15.501-8.215,32.141-8.215,49.456 C103.821,274.792,107.225,292.797,113.47,309.408z"
                    />
                    <path
                      fill="#518EF8"
                      d="M507.527,208.176C510.467,223.662,512,239.655,512,256c0,18.328-1.927,36.206-5.598,53.451 c-12.462,58.683-45.025,109.925-90.134,146.187l-0.014-0.014l-73.044-3.727l-10.338-64.535 c29.932-17.554,53.324-45.025,65.646-77.911h-136.89V208.176h138.887L507.527,208.176L507.527,208.176z"
                    />
                    <path
                      fill="#28B446"
                      d="M416.253,455.624l0.014,0.014C372.396,490.901,316.666,512,256,512 c-97.491,0-182.252-54.491-225.491-134.681l82.961-67.91c21.619,57.698,77.278,98.771,142.53,98.771 c28.047,0,54.323-7.582,76.87-20.818L416.253,455.624z"
                    />
                    <path
                      fill="#F14336"
                      d="M419.404,58.936l-82.933,67.896c-23.335-14.586-50.919-23.012-80.471-23.012 c-66.729,0-123.429,42.957-143.965,102.724l-83.397-68.276h-0.014C71.23,56.123,157.06,0,256,0 C318.115,0,375.068,22.126,419.404,58.936z"
                    />
                  </svg>
                  <span>{copy.googleCta}</span>
                </button>
              </>
            )}
          </form>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-[20px] border border-[#111315]/15 bg-[#0F766E] p-6 text-[#F8F7F4]">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              {copy.partnerNoticeTitle}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#F8F7F4]/90">
              {copy.partnerNoticeDesc}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/partners"
                className="inline-flex min-h-9 items-center rounded-[10px] border border-[#F8F7F4]/50 px-3 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#F8F7F4] hover:text-[#111315]"
              >
                {copy.partnersLink}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-9 items-center rounded-[10px] border border-[#F8F7F4]/50 px-3 text-xs font-bold uppercase tracking-wider text-[#F8F7F4] hover:bg-[#F8F7F4] hover:text-[#111315]"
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
