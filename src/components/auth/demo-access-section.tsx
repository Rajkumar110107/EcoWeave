"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  Building2,
  Compass,
  GraduationCap,
  Loader2,
  Microscope,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { DEMO_ROLES, DEMO_ROLE_META, type DemoRole } from "@/lib/demo-shared";

function DemoRoleIcon({ role }: { role: DemoRole }) {
  const cls = "h-4 w-4 shrink-0";
  switch (role) {
    case "student":
      return <GraduationCap className={cls} />;
    case "mentor":
      return <Microscope className={cls} />;
    case "admin":
      return <Shield className={cls} />;
    case "ambassador":
      return <Users className={cls} />;
    case "partner":
      return <Building2 className={cls} />;
    case "instructor":
      return <BookOpenCheck className={cls} />;
  }
}

export function DemoAccessSection() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<DemoRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enterDemo = async (role: DemoRole) => {
    setLoadingRole(role);
    setError(null);
    try {
      const res = await fetch("/api/demo/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = (await res.json()) as { redirectUrl?: string; error?: string };
      if (!res.ok || !data.redirectUrl) {
        setError(data.error ?? "Unable to launch demo mode right now.");
        setLoadingRole(null);
        return;
      }
      router.push(data.redirectUrl);
      router.refresh();
    } catch {
      setError("Network error launching demo preview.");
      setLoadingRole(null);
    }
  };

  return (
    <section
      aria-labelledby="explore-demo-heading"
      className="mt-7 rounded-2xl border border-primary/20 bg-navbar p-6 shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-champagne/80 text-primary">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-secondary">
              Instant Read-Only Sandbox
            </p>
            <h2
              id="explore-demo-heading"
              className="font-serif text-[1.45rem] font-semibold leading-none text-espresso"
            >
              Explore Demo
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-secondary">
          <Compass className="h-3 w-3 text-primary" /> No Sign-Up Needed
        </span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-secondary">
        Preview any EcoWeave Technologies workspace with isolated sample data. Demo mode is strictly read-only — real accounts, payments, emails, uploads, and certificates are never touched.
      </p>

      {error && (
        <div className="mt-3 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-2 text-xs text-[#6B271D]">
          {error}
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_ROLES.map((role) => {
          const meta = DEMO_ROLE_META[role];
          const busy = loadingRole === role;
          return (
            <button
              key={role}
              type="button"
              disabled={Boolean(loadingRole)}
              onClick={() => void enterDemo(role)}
              className="group flex flex-col rounded-xl border border-border bg-surface p-3.5 text-left transition-all hover:border-primary/60 hover:bg-soft-beige/65 focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-65"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-primary transition-colors group-hover:border-primary/30 group-hover:bg-champagne/70">
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <DemoRoleIcon role={role} />
                  )}
                </span>
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-secondary group-hover:text-primary">
                  Open →
                </span>
              </div>
              <span className="mt-2.5 text-xs font-semibold text-espresso">
                {meta.label}
              </span>
              <span className="mt-0.5 text-[0.68rem] leading-snug text-secondary">
                {meta.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
