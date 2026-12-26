"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { PasswordInput } from "@/components/auth/password-input";
import { resetPasswordSchema } from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#8E3B2E]/25 bg-[#FDF1EE] text-[#7D2E22]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-[2rem] font-semibold text-espresso">
          Reset link missing
        </h1>
        <p className="mt-3 text-sm text-secondary">
          This URL does not include a valid password reset token. Please request a fresh reset link.
        </p>
        <Link
          href="/forgot-password"
          className="mt-7 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-soft-beige text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-[2rem] font-semibold text-espresso">
          Password Updated
        </h1>
        <p className="mt-3 text-sm text-secondary">
          Your password has been securely updated and prior sessions have been cleared.
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
        >
          <span>Sign In Now</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = resetPasswordSchema.safeParse({
      token,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setFormError("Please review the password requirements below.");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!response.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setFormError(body.error ?? "Unable to reset password.");
        setSubmitting(false);
        return;
      }
      setDone(true);
      setSubmitting(false);
    } catch {
      setFormError("Network error while resetting password. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-9">
      <div className="mb-6">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
          New Credentials
        </p>
        <h1 className="mt-2 font-serif text-[2.1rem] font-semibold leading-tight text-espresso">
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Choose a strong password with at least 10 characters, including upper and lower case letters, a number, and a symbol.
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
            htmlFor="reset-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
          >
            New Password
          </label>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: "" }));
              }
            }}
            hasError={Boolean(fieldErrors.password)}
            placeholder="Enter new strong password"
            className="bg-background"
          />
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs font-medium text-[#7D2E22]">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reset-confirm"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
          >
            Confirm Password
          </label>
          <PasswordInput
            id="reset-confirm"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
              }
            }}
            hasError={Boolean(fieldErrors.confirmPassword)}
            placeholder="Re-enter new password"
            className="bg-background"
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1.5 text-xs font-medium text-[#7D2E22]">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Updating password...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </button>
      </form>
    </div>
  );
}
