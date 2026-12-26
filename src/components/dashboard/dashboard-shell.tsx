import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Home, ShieldCheck } from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";
import { ResendVerificationButton } from "@/components/dashboard/resend-verification-button";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { ROLE_LABELS } from "@/lib/auth-shared";
import type { SafeUserRecord } from "@/lib/dal";

type DashboardShellProps = {
  user: SafeUserRecord;
  title: string;
  description: string;
  children?: ReactNode;
};

function getProfileEntries(user: SafeUserRecord): Array<{ label: string; value: string }> {
  const p = user.profile;
  if (!p) return [];

  const entries: Array<{ label: string; value: string | null }> = [
    { label: "Mobile Number", value: p.mobileNumber },
    { label: "College", value: p.college },
    { label: "Institution", value: p.institution },
    { label: "Department", value: p.department },
    { label: "Degree", value: p.degree },
    { label: "Academic Year", value: p.academicYear },
    { label: "Skills", value: p.skills },
    { label: "Areas of Interest", value: p.areasOfInterest },
    { label: "Qualification", value: p.qualification },
    { label: "Areas of Expertise", value: p.areasOfExpertise },
    { label: "Research Experience", value: p.researchExperience },
    { label: "Motivation", value: p.motivation },
    { label: "Organization Name", value: p.organizationName },
    { label: "Contact Person", value: p.contactPerson },
    { label: "Phone Number", value: p.phoneNumber },
    { label: "Organization Type", value: p.organizationType },
    { label: "Website", value: p.website },
  ];

  return entries.filter((entry): entry is { label: string; value: string } =>
    Boolean(entry.value)
  );
}

export function DashboardShell({
  user,
  title,
  description,
  children,
}: DashboardShellProps) {
  const profileEntries = getProfileEntries(user);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-navbar/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" aria-label="EcoWeave Technologies Home">
            <BrandWordmark />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/notifications"
              className="hidden rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-secondary hover:text-espresso md:inline-flex"
            >
              Notifications
            </Link>
            <Link
              href="/messages"
              className="hidden rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-secondary hover:text-espresso md:inline-flex"
            >
              Messages
            </Link>
            <Link
              href="/documents"
              className="hidden rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-secondary hover:text-espresso md:inline-flex"
            >
              Documents
            </Link>
            <span className="hidden rounded-full border border-border bg-champagne/65 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-espresso sm:inline-flex">
              {ROLE_LABELS[user.role]}
            </span>
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-secondary transition-colors hover:text-espresso md:inline-flex"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Public Site</span>
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        {/* Email Verification Notice */}
        {!user.emailVerified && (
          <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-primary/25 bg-soft-beige px-6 py-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-espresso">
                  Email verification pending
                </p>
                <p className="mt-0.5 text-xs text-secondary">
                  Please verify <span className="font-medium text-espresso">{user.email}</span> to confirm account ownership.
                </p>
              </div>
            </div>
            <ResendVerificationButton email={user.email} />
          </div>
        )}

        {/* Header */}
        <section className="rounded-2xl border border-border bg-surface p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                {ROLE_LABELS[user.role]} Workspace
              </p>
              <h1 className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-semibold leading-tight text-espresso">
                {title}
              </h1>
              <p className="mt-2.5 max-w-2xl text-[0.95rem] leading-[1.72] text-secondary">
                {description}
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-espresso">
              {user.emailVerified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  <span>Verified Account</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
                  <span>Unverified Email</span>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Account Profile Card */}
        <section className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-surface p-7 lg:col-span-5">
            <h2 className="font-serif text-[1.6rem] font-semibold text-espresso">
              Account Summary
            </h2>
            <dl className="mt-5 divide-y divide-border/80 text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-secondary">Name</dt>
                <dd className="text-right font-medium text-espresso">
                  {user.name ?? "Not provided"}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-secondary">Email</dt>
                <dd className="break-all text-right font-medium text-espresso">
                  {user.email}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-secondary">Assigned Role</dt>
                <dd className="text-right font-semibold text-primary">
                  {ROLE_LABELS[user.role]}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-secondary">Account Status</dt>
                <dd className="text-right font-medium text-espresso">
                  {user.isActive ? "Active" : "Inactive"}
                </dd>
              </div>
            </dl>
            <p className="mt-5 rounded-lg border border-border bg-navbar px-3.5 py-2.5 text-xs text-secondary">
              Role assignments are enforced server-side and cannot be modified by users.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-7 lg:col-span-7">
            <h2 className="font-serif text-[1.6rem] font-semibold text-espresso">
              Profile Details
            </h2>
            {profileEntries.length > 0 ? (
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {profileEntries.map((entry) => (
                  <div
                    key={entry.label}
                    className="rounded-xl border border-border bg-background px-4 py-3.5"
                  >
                    <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                      {entry.label}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-espresso">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-sm text-secondary">
                No supplemental role profile fields are recorded for this account.
              </p>
            )}
          </div>
        </section>

        {children && <div className="mt-8">{children}</div>}
      </main>
    </div>
  );
}
