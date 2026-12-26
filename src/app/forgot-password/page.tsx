import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password — EcoWeave Technologies",
  description: "Request a single-use password reset link for your EcoWeave account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      asideTitle="Secure account recovery"
      asideDescription="Password reset tokens are cryptographically random, stored only as SHA-256 hashes, and expire automatically after one hour."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
