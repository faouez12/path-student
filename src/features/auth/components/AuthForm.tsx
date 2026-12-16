"use client";

import { ArrowRight, Building2, Lock, Mail, Sparkles, User } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient, signIn, signUp } from "@/lib/auth-client";
import type { SupportedLocale } from "@/server/i18n/locale";
import type { AuthCopy } from "../copy";

function subscribeNoop() {
  return () => {};
}

function getDemoPreviewPresence() {
  if (typeof window === "undefined") return false;
  return Boolean(window.sessionStorage.getItem("demoPreviewToken"));
}

function resolveDashboardTarget(role: string | undefined, isSignup: boolean): string {
  if (role === "admin") return "/admin";
  if (role === "company") return "/company";
  if (role === "mentor") return "/mentor";
  return isSignup ? "/onboarding" : "/dashboard";
}

/**
 * Shared responsive authentication card (max 3 fields/screen, Email + Password + Google OAuth).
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
  const hasDemoPreview = useSyncExternalStore(
    subscribeNoop,
    getDemoPreviewPresence,
    () => false
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

        const role = (result.data?.user as { role?: string } | undefined)?.role;
        router.push(resolveDashboardTarget(role, true));
        router.refresh();
        return;
      }

      const result = await signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setErrorMessage(result.error.message || copy.errorGeneric);
        setSubmitting(false);
        return;
      }

      let role = (result.data?.user as { role?: string } | undefined)?.role;
      if (!role) {
        const sessionRes = await authClient.getSession();
        role = (sessionRes.data?.user as { role?: string } | undefined)?.role;
      }

      router.push(resolveDashboardTarget(role, false));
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

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {isSignup ? copy.signupTitle : copy.loginTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {isSignup ? copy.signupSubtitle : copy.loginSubtitle}
          </p>

          {isSignup && hasDemoPreview && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
              {copy.demoDetected}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  {copy.nameLabel}
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
                    onChange={(event) => setName(event.target.value)}
                    placeholder={copy.namePlaceholder}
                    className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pe-3 ps-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {copy.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={copy.emailPlaceholder}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pe-3 ps-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                {copy.passwordLabel}
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={copy.passwordPlaceholder}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pe-3 ps-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {submitting
                  ? isSignup
                    ? copy.signupLoading
                    : copy.loginLoading
                  : isSignup
                    ? copy.signupCta
                    : copy.loginCta}
              </span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium uppercase text-slate-400">
              {copy.orDivider}
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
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

          <p className="mt-5 text-center text-xs text-slate-600">
            {isSignup ? copy.hasAccount : copy.noAccount}{" "}
            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-semibold text-slate-900 underline underline-offset-4 hover:text-amber-700"
            >
              {isSignup ? copy.signInLink : copy.createAccountLink}
            </Link>
          </p>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-800 shadow-xs">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {copy.partnerNoticeTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {copy.partnerNoticeDesc}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/partners"
                className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100"
              >
                {copy.partnersLink}
              </Link>
              <Link
                href="/pricing"
                className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100"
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
