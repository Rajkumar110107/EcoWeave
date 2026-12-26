import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { getDashboardForRole } from "@/lib/auth-shared";
import { getCurrentUser } from "@/lib/dal";
import { BrandWordmark } from "@/components/brand-mark";

export const metadata: Metadata = {
  title: "Access Denied — EcoWeave Technologies",
  description: "You do not have permission to access this page.",
};

async function UnauthorizedActions() {
  let dashboardHref = "/login";
  let dashboardLabel = "Sign In";

  try {
    const user = await getCurrentUser();
    if (user) {
      dashboardHref = getDashboardForRole(user.role);
      dashboardLabel = "Return to My Dashboard";
    }
  } catch {
    // Database may not be configured yet; fall back safely to login link.
  }

  return (
    <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
      <Link
        href={dashboardHref}
        className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
      >
        {dashboardLabel}
      </Link>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-6 py-2.5 text-sm font-medium text-espresso transition-colors hover:bg-soft-beige"
      >
        Public Homepage
      </Link>
    </div>
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-12">
      <Link href="/" className="mb-8" aria-label="EcoWeave Technologies Home">
        <BrandWordmark />
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-[0_24px_60px_-30px_rgba(31,25,18,0.18)] sm:p-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#8E3B2E]/25 bg-[#FDF1EE] text-[#7D2E22]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
          403 &middot; Forbidden
        </p>
        <h1 className="mt-2 font-serif text-[2.1rem] font-semibold text-espresso">
          Access Restricted
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          Your account role does not have permission to view this dashboard or resource. Access attempts are logged for security review.
        </p>

        <Suspense
          fallback={
            <div className="mt-7 text-xs text-secondary">Loading options...</div>
          }
        >
          <UnauthorizedActions />
        </Suspense>
      </div>
    </div>
  );
}
