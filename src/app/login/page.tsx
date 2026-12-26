import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { DemoAccessSection } from "@/components/auth/demo-access-section";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Login — EcoWeave Technologies",
  description:
    "Sign in securely to your EcoWeave Technologies dashboard as a student, mentor, ambassador, industry partner, or administrator.",
};

export default function LoginPage() {
  return (
    <AuthShell
      wide
      asideTitle="Empowering Innovation. Connecting Knowledge."
      asideDescription="Sign in to access your role-specific EcoWeave workspace, review profile details, and stay connected with learning and research opportunities."
    >
      <div className="mx-auto max-w-md">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-border bg-surface p-9 text-center text-sm text-secondary">
              Loading sign-in form...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
      <DemoAccessSection />
    </AuthShell>
  );
}
