import type { Metadata } from "next";
import { AboutSection } from "@/components/about-section";
import { CtaSection } from "@/components/cta-section";
import { HeroSection } from "@/components/hero-section";
import { HomepageShell } from "@/components/homepage-shell";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { ProgrammesSection } from "@/components/programmes-section";
import { ResearchSection } from "@/components/research-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhyEcoWeaveSection } from "@/components/why-ecoweave-section";

export const metadata: Metadata = {
  title: "EcoWeave Technologies — Empowering Innovation & Academic Excellence",
  description:
    "Explore applied internships, structured online learning, interdisciplinary research, and the Student Ambassador Programme at EcoWeave Technologies.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <HomepageShell>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-surface"
      >
        Skip to main content
      </a>

      <SiteHeader />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <AboutSection />
        <ProgrammesSection />
        <WhyEcoWeaveSection />
        <ResearchSection />
        <HowItWorksSection />
        <CtaSection />
      </main>

      <SiteFooter />
    </HomepageShell>
  );
}
