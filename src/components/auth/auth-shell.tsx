import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";

type AuthShellProps = {
  children: ReactNode;
  asideTitle: string;
  asideDescription: string;
  asideNotes?: string[];
  wide?: boolean;
};

export function AuthShell({
  children,
  asideTitle,
  asideDescription,
  asideNotes = [
    "Server-verified role-based access control",
    "Encrypted HttpOnly session cookies",
    "Hashed passwords & single-use recovery tokens",
  ],
  wide = false,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* Left editorial brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-primary/20 bg-espresso p-10 text-cream lg:col-span-5 lg:flex xl:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-24 h-[380px] w-[380px] rounded-full bg-primary/45 blur-[95px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-2xl border border-champagne/15"
          />

          <div className="relative z-10">
            <Link href="/" aria-label="EcoWeave Technologies Home">
              <BrandWordmark variant="light" />
            </Link>
          </div>

          <div className="relative z-10 my-12 max-w-md">
            <p className="mb-4 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-champagne">
              Academic &amp; Technology Portal
            </p>
            <h2 className="font-serif text-[2.4rem] font-semibold leading-[1.12] text-cream xl:text-[2.75rem]">
              {asideTitle}
            </h2>
            <p className="mt-5 text-[0.95rem] leading-[1.76] text-cream/78">
              {asideDescription}
            </p>

            <ul className="mt-9 space-y-3 border-t border-champagne/20 pt-7 text-[0.84rem] text-cream/82">
              {asideNotes.map((note) => (
                <li key={note} className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-champagne" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-cream/60">
            <span>&copy; 2026 EcoWeave Technologies</span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-champagne/90 transition-colors hover:text-cream"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public Site</span>
            </Link>
          </div>
        </aside>

        {/* Right form surface */}
        <main className="flex flex-col bg-background lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border bg-navbar px-5 py-4 lg:hidden">
            <Link href="/" aria-label="EcoWeave Technologies Home">
              <BrandWordmark />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-espresso"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
            <div className={wide ? "w-full max-w-2xl" : "w-full max-w-md"}>
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
