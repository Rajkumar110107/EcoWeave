"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const hasTriggered = useRef(false);

  const [state, setState] = useState<"verifying" | "success" | "error">(
    token ? "verifying" : "error"
  );
  const [message, setMessage] = useState(
    token
      ? "Verifying your email address..."
      : "This verification link is missing a valid token."
  );

  useEffect(() => {
    if (!token || hasTriggered.current) return;
    hasTriggered.current = true;

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const body = (await response.json()) as {
          message?: string;
          error?: string;
        };
        if (!response.ok) {
          setState("error");
          setMessage(body.error ?? "This verification link is invalid or has expired.");
          return;
        }
        setState("success");
        setMessage(
          body.message ?? "Your email address has been verified successfully."
        );
      })
      .catch(() => {
        setState("error");
        setMessage("Unable to verify your email right now. Please try again.");
      });
  }, [token]);

  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.2)] sm:p-10">
      {state === "verifying" && (
        <>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-soft-beige text-primary">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <h1 className="font-serif text-[2rem] font-semibold text-espresso">
            Verifying Email
          </h1>
          <p className="mt-3 text-sm text-secondary">{message}</p>
        </>
      )}

      {state === "success" && (
        <>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/20 bg-soft-beige text-primary">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-[2rem] font-semibold text-espresso">
            Email Verified
          </h1>
          <p className="mt-3 text-sm text-secondary">{message}</p>
          <Link
            href="/login"
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
          >
            <span>Continue to Login</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      )}

      {state === "error" && (
        <>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#8E3B2E]/25 bg-[#FDF1EE] text-[#7D2E22]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-[2rem] font-semibold text-espresso">
            Verification Failed
          </h1>
          <p className="mt-3 text-sm text-secondary">{message}</p>
          <Link
            href="/login"
            className="mt-7 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
          >
            Return to Login
          </Link>
        </>
      )}
    </div>
  );
}
