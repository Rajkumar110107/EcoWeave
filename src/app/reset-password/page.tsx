import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password — EcoWeave Technologies",
  description: "Choose a new password for your EcoWeave Technologies account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      asideTitle="Restore access safely"
      asideDescription="After updating your password, existing database sessions are revoked and the reset token is permanently marked as used."
    >
      <Suspense
        fallback={
          <div className="rounded-2xl border border-border bg-surface p-9 text-center text-sm text-secondary">
            Validating reset link...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
