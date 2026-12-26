import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailView } from "@/components/auth/verify-email-view";

export const metadata: Metadata = {
  title: "Verify Email — EcoWeave Technologies",
  description: "Verify your email address for EcoWeave Technologies.",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      asideTitle="Confirming your identity"
      asideDescription="Email verification links are single-use, time-limited tokens stored securely as SHA-256 hashes."
    >
      <Suspense
        fallback={
          <div className="rounded-2xl border border-border bg-surface p-9 text-center text-sm text-secondary">
            Preparing verification check...
          </div>
        }
      >
        <VerifyEmailView />
      </Suspense>
    </AuthShell>
  );
}
