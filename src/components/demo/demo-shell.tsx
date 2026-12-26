"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Loader2,
  LogOut,
  Menu,
  RotateCcw,
  X,
} from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";
import {
  DEMO_ROLES,
  DEMO_ROLE_META,
  DEMO_ROLE_SECTIONS,
  type DemoRole,
} from "@/lib/demo-shared";
import { cn } from "@/lib/utils";

const SCENARIO_STEPS = [
  "Student Demo → Internships & Apps → Apply for an internship.",
  "Switch to Admin Demo → Applications → Shortlist, Select, Assign Mentor & Issue Offer Letter PDF.",
  "Switch back to Student Demo → Uploads & Offer PDFs → Download watermarked Offer Letter PDF.",
  "Switch to Mentor Demo → Tasks & Milestones → Assign a task to Aarav Kulkarni.",
  "Switch to Student Demo → Tasks & Submissions → Submit the task.",
  "Switch to Mentor Demo → Review Submissions → Approve/Grade & Evaluations → Recommend Completion.",
  "Switch to Admin Demo → Offers & Certificates → Approve Completion & Issue Certificate PDF.",
  "Also try: Student Demo → Courses & Quizzes → Simulate PAID / FAILED / PENDING payment & download Receipt PDF!",
];

export function DemoShell({
  role,
  activeSection,
  children,
}: {
  role: DemoRole;
  activeSection: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const meta = DEMO_ROLE_META[role];
  const sections = DEMO_ROLE_SECTIONS[role];

  const switchRole = async (nextRole: DemoRole) => {
    if (nextRole === role) return;
    setBusy("switch");
    try {
      const res = await fetch("/api/demo/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        router.push(`/demo/${nextRole}`);
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all demo data back to the initial sample snapshot?")) return;
    setBusy("reset");
    try {
      const res = await fetch("/api/demo/reset", { method: "POST" });
      if (res.ok) {
        router.refresh();
        window.location.reload();
      }
    } finally {
      setBusy(null);
    }
  };

  const handleExit = async () => {
    setBusy("exit");
    try {
      await fetch("/api/demo/exit", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const renderLinks = (isMobile: boolean) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      <p className="mb-2 px-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-secondary/75">
        {meta.shortTitle} Demo
      </p>
      {sections.map((section) => {
        const href =
          section.slug === "overview"
            ? `/demo/${role}`
            : `/demo/${role}/${section.slug}`;
        const active = section.slug === activeSection;
        return (
          <Link
            key={section.slug}
            href={href}
            onClick={() => isMobile && setMobileOpen(false)}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2 text-[0.82rem] font-medium transition-colors",
              active
                ? "bg-primary text-surface shadow-xs"
                : "text-espresso/85 hover:bg-soft-beige hover:text-espresso"
            )}
          >
            <span className="truncate">{section.label}</span>
          </Link>
        );
      })}

      <div className="mt-auto space-y-1.5 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => void handleReset()}
          disabled={Boolean(busy)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-secondary hover:bg-soft-beige hover:text-espresso disabled:opacity-60"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
        <button
          type="button"
          onClick={() => void handleExit()}
          disabled={Boolean(busy)}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#7D2E22] hover:bg-[#FDF1EE] disabled:opacity-60"
        >
          {busy === "exit" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
          <span>Exit Demo</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Persistent DEMO MODE banner */}
      <div
        role="status"
        className="sticky top-0 z-40 border-b border-primary/30 bg-champagne px-4 py-2 text-espresso sm:px-6"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-espresso px-2.5 py-0.5 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-cream">
              <AlertTriangle className="h-3 w-3 text-champagne" />
              DEMO MODE
            </span>
            <span className="font-semibold">{meta.label}</span>
            <span className="hidden text-espresso/80 xl:inline">
              — Interactive sandbox (changes persist across refreshes &amp; role switches, isolated from production).
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-[0.68rem] font-semibold">
              <span className="hidden sm:inline">Switch Role:</span>
              <select
                value={role}
                disabled={Boolean(busy)}
                onChange={(e) => void switchRole(e.target.value as DemoRole)}
                className="rounded-lg border border-espresso/25 bg-surface px-2.5 py-1 text-xs font-medium text-espresso"
              >
                {DEMO_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {DEMO_ROLE_META[r].label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-espresso/25 bg-surface px-2.5 py-1 text-xs font-semibold text-espresso hover:bg-soft-beige"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-1 rounded-lg border border-espresso/25 bg-surface px-2.5 py-1 text-xs font-semibold text-espresso hover:bg-soft-beige disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => void handleExit()}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-1 rounded-lg bg-espresso px-3 py-1 text-xs font-semibold text-cream hover:bg-primary disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario guide modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  Demo Scenario Guide
                </p>
                <h2 className="mt-1 font-serif text-[1.6rem] font-semibold text-espresso">
                  Try the Interconnected Workflow
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg border border-border bg-background p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-xs leading-relaxed text-espresso">
              {SCENARIO_STEPS.map((step, i) => (
                <li key={step} className="flex gap-2.5 rounded-lg border border-border bg-background px-3 py-2">
                  <span className="font-bold text-primary">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-primary py-2 text-xs font-semibold text-surface hover:bg-espresso"
            >
              Got it — Start Exploring
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-1">
        <aside className="sticky top-[48px] hidden h-[calc(100vh-48px)] w-[256px] shrink-0 flex-col border-r border-border bg-navbar lg:flex">
          <div className="flex h-[68px] items-center border-b border-border px-4">
            <Link href={`/demo/${role}`} aria-label={meta.label}>
              <BrandWordmark showSubtitle={false} />
            </Link>
          </div>
          {renderLinks(false)}
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-espresso/45" />
            <aside className="relative z-10 flex h-full w-[268px] max-w-[85vw] flex-col border-r border-border bg-navbar shadow-xl">
              <div className="flex h-[66px] items-center justify-between border-b border-border px-4">
                <BrandWordmark showSubtitle={false} />
                <button type="button" onClick={() => setMobileOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderLinks(true)}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[66px] items-center justify-between border-b border-border bg-navbar/95 px-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open demo menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  {meta.subtitle}
                </p>
                <p className="text-xs font-semibold text-espresso">
                  EcoWeave Technologies — {meta.label}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-primary/25 bg-soft-beige px-3 py-1 text-[0.68rem] font-semibold text-primary">
              Interactive Sandbox
            </span>
          </header>

          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-7 sm:py-9">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
