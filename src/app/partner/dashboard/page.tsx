import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, FlaskConical, Mail } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Industry Partner Dashboard — EcoWeave Technologies",
};

async function PartnerDashboardContent() {
  const user = await requireRole(["PARTNER"], "/partner/dashboard");

  return (
    <DashboardShell
      user={user}
      title={`Welcome, ${user.profile?.organizationName ?? user.name ?? "Partner"}`}
      description="View your organization profile and connect with EcoWeave Technologies on academic and innovation initiatives."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { title: "Internship Domains", href: "/internships", icon: Briefcase, text: "Review our nine structured internship tracks." },
          { title: "Research & Innovation", href: "/research", icon: FlaskConical, text: "Explore interdisciplinary collaboration domains." },
          { title: "Partnership Desk", href: "/contact", icon: Mail, text: "Initiate project or academic discussions." },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-primary/60 hover:bg-soft-beige/40"
            >
              <Icon className="h-5 w-5 text-primary" />
              <h3 className="mt-4 font-serif text-[1.4rem] font-semibold text-espresso">
                {card.title}
              </h3>
              <p className="mt-2 text-sm text-secondary">{card.text}</p>
            </Link>
          );
        })}
      </div>
    </DashboardShell>
  );
}

export default function PartnerDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading partner workspace...</div>}>
      <PartnerDashboardContent />
    </Suspense>
  );
}
