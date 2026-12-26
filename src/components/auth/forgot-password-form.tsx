"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { forgotPasswordSchema } from "@/lib/validation/auth";
import { cn } from "@/lib/utils";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setError(body.error ?? "Unable to request a password reset right now.");
        setSubmitting(false);
        return;
      }
      setSentMessage(
        body.message ??
          "If an account exists with that email address, reset instructions have been prepared."
      );
      setSubmitting(false);
    } catch {
      setError("Network error while sending request. Please try again.");
      setSubmitting(false);
    }
  };

  if (sentMessage) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-9">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-soft-beige text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-[2rem] font-semibold text-espresso">
          Check your email
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          {sentMessage}
        </p>
        <p className="mt-3 rounded-lg border border-border bg-navbar px-4 py-2.5 text-xs text-secondary">
          For security, we display the same confirmation whether or not an account exists for that email.
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-9">
      <div className="mb-6">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
          Account Recovery
        </p>
        <h1 className="mt-2 font-serif text-[2.1rem] font-semibold leading-tight text-espresso">
          Forgot password?
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Enter your registered email address and we will prepare a single-use password reset link.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-3 text-sm text-[#6B271D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary"
          >
            Email Address
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            placeholder="you@institution.edu"
            className={cn(
              "w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm text-espresso placeholder:text-secondary/55 focus:outline-none focus:ring-2",
              error
                ? "border-[#8E3B2E] focus:border-[#8E3B2E] focus:ring-[#8E3B2E]/20"
                : "border-border focus:border-primary focus:ring-accent"
            )}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-surface transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Preparing link...</span>
            </>
          ) : (
            <>
              <Mail className="h-4 w-4" />
              <span>Send Reset Instructions</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
