"use client";

import { Eye, EyeOff, Lock, Mail, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { signIn } from "@/lib/auth-client";

interface AuthPromptModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  onSuccess?: () => void | Promise<void>;
}

/**
 * Compact Sign-In pop-up modal (Email + Password + Google) triggered when a logged-out
 * visitor clicks Save / Bookmark / Dream Job / any action that requires an account.
 */
export function AuthPromptModal({
  open,
  onClose,
  title = "Sign in to continue",
  subtitle = "Save jobs, track applications, and unlock AI matching in seconds.",
  onSuccess,
}: AuthPromptModalProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
      });
      if (result.error) {
        setErrorMsg(result.error.message || "Invalid email or password.");
        return;
      }
      await onSuccess?.();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const callbackURL =
        typeof window !== "undefined" ? window.location.href : "/";
      const result = await signIn.social({
        provider: "google",
        callbackURL,
      });
      if (result.error) {
        setErrorMsg(result.error.message || "Google sign-in failed.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Google sign-in failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#111315]/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl border border-[#111315]/15 bg-[#FFFFFF] p-7 text-[#111315] shadow-[0_32px_80px_-20px_rgba(17,19,21,0.55)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in popup"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#111315]/55 transition-colors hover:bg-[#F8F7F4] hover:text-[#111315]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Skill Bridge
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold uppercase text-[#111315]">
            {title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#111315]/65">
            {subtitle}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111315]">
              Email
            </label>
            <div className="flex h-11 items-center rounded-xl border border-[#111315]/20 bg-white px-3 transition-colors focus-within:border-[#0F766E]">
              <Mail className="h-4 w-4 shrink-0 text-[#111315]/45" aria-hidden="true" />
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="ms-2.5 h-full w-full bg-transparent text-sm text-[#111315] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111315]">
              Password
            </label>
            <div className="flex h-11 items-center rounded-xl border border-[#111315]/20 bg-white px-3 transition-colors focus-within:border-[#0F766E]">
              <Lock className="h-4 w-4 shrink-0 text-[#111315]/45" aria-hidden="true" />
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="ms-2.5 h-full w-full bg-transparent text-sm text-[#111315] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="cursor-pointer text-[#111315]/45 hover:text-[#111315]"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="h-11 w-full cursor-pointer rounded-xl bg-[#111315] text-xs font-bold uppercase tracking-[0.1em] text-[#F8F7F4] transition-colors hover:bg-[#0F766E] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#111315]/12" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#111315]/45">
            Or with
          </span>
          <div className="h-px flex-1 bg-[#111315]/12" />
        </div>

        <button
          type="button"
          disabled={loading || googleLoading}
          onClick={handleGoogleSignIn}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#111315]/20 bg-white text-sm font-semibold text-[#111315] transition-colors hover:border-[#0F766E] disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 512 512" aria-hidden="true">
            <path fill="#FBBB00" d="M113.47 309.41 95.65 375.94l-65.14 1.38C11.04 341.21 0 299.9 0 256c0-42.45 10.32-82.48 28.62-117.73h.01l57.99 10.63 25.4 57.64c-5.32 15.5-8.22 32.14-8.22 49.46 0 18.79 3.4 36.8 9.67 53.41z" />
            <path fill="#518EF8" d="M507.53 208.18C510.47 223.66 512 239.66 512 256c0 18.33-1.93 36.21-5.6 53.45-12.46 58.68-45.03 109.93-90.13 146.19l-.01-.01-73.04-3.73-10.34-64.54c29.93-17.55 53.32-45.03 65.65-77.91H261.64V208.18h245.89z" />
            <path fill="#28B446" d="M416.25 455.62l.01.01C372.4 490.9 316.67 512 256 512c-97.49 0-182.25-54.49-225.49-134.68l82.96-67.91c21.62 57.7 77.28 98.77 142.53 98.77 28.05 0 54.32-7.58 76.87-20.82l83.38 68.26z" />
            <path fill="#F14336" d="M419.4 58.94l-82.93 67.9c-23.34-14.59-50.92-23.01-80.47-23.01-66.73 0-123.43 42.96-143.97 102.72l-83.4-68.28h-.01C71.23 56.12 157.06 0 256 0c62.12 0 119.07 22.13 163.4 58.94z" />
          </svg>
          <span>{googleLoading ? "Connecting..." : "Continue with Google"}</span>
        </button>

        <p className="mt-4 text-center text-xs text-[#111315]/60">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            onClick={onClose}
            className="font-bold text-[#0F766E] hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
