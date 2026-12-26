import { Suspense, type ReactNode } from "react";
import { HomepageShell } from "@/components/homepage-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <HomepageShell>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-surface"
      >
        Skip to main content
      </a>
      <Suspense fallback={<div className="h-[76px] border-b border-border bg-navbar" />}>
        <SiteHeader />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </HomepageShell>
  );
}
