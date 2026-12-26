import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register — EcoWeave Technologies",
  description:
    "Create your EcoWeave Technologies account as a Student, Mentor, Student Ambassador, or Industry Partner.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      wide
      asideTitle="Build your academic and technology profile"
      asideDescription="Choose your account type to join EcoWeave Technologies. Your assigned role is validated and enforced on the server for secure access."
      asideNotes={[
        "Student, Mentor, Ambassador & Partner onboarding",
        "All inputs validated server-side with Zod",
        "Administrator accounts are provisioned strictly via CLI",
      ]}
    >
      <RegisterForm />
    </AuthShell>
  );
}
