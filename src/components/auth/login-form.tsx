"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { PasswordInput } from "@/components/auth/password-input";
import { isRoleKey, sanitizeCallbackUrl } from "@/lib/auth-shared";
import { loginSchema } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError("Please enter a valid email address and password.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        rememberMe: String(parsed.data.rememberMe),
        redirect: false,
      });

      if (!result || result.error) {
        setFormError(
          "Incorrect email address or password. Please check your credentials and try again."
        );
        setSubmitting(false);
        return;
      }

      // Fetch the server-verified user role before redirecting
      const meResponse = await fetch("/api/me", { cache: "no-store" });
      if (!meResponse.ok) {
        setFormError(
          "Session could not be verified. Please ensure cookies are enabled and try again."
        );
        setSubmitting(false);
        return;
      }

      const payload = (await meResponse.json()) as {
        user?: { role?: unknown };
      };
      const role = isRoleKey(payload.user?.role) ? payload.user.role : undefined;
      const target = sanitizeCallbackUrl(callbackUrl, role);

      router.push(target);
      router.refresh();
    } catch {
      setFormError(
        "Unable to sign in right now. Please confirm the database and auth environment are configured."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-9">
      <div className="mb-7">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
          Welcome Back
        </p>
        <h1 className="mt-2 font-serif text-[2.2rem] font-semibold leading-tight text-espresso">
          Sign in to EcoWeave
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Access your role-specific dashboard, programmes, and resources.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-3 text-sm text-[#6B271D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="you@institution.edu"
            className={cn(
              "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
              fieldErrors.email
                ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                : "border-border focus:border-primary focus:ring-accent"
            )}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs font-medium text-[#7D2E22]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            hasError={Boolean(fieldErrors.password)}
            aria-invalid={Boolean(fieldErrors.password)}
            placeholder="Enter your password"
            className="bg-background"
          />
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs font-medium text-[#7D2E22]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-secondary select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-4 w-4 rounded border-border accent-[#5E442F]"
          />
          <span>Remember me on this device</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
        New to EcoWeave Technologies?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}
