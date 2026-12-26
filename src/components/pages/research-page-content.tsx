"use client";

import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  Leaf,
  Lightbulb,
  Network,
  ShieldCheck,
} from "lucide-react";
import { INNOVATION_INITIATIVES } from "@/lib/site-data";
import {
  IDEA_SUBMISSION_STEPS,
  RESEARCH_OPPORTUNITIES,
  RESEARCH_PAGE_DOMAINS,
} from "@/lib/pages-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";

function ResearchIcon({
  name,
}: {
  name: (typeof RESEARCH_PAGE_DOMAINS)[number]["icon"];
}) {
  const cls = "h-5 w-5";
  switch (name) {
    case "leaf":
      return <Leaf className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "globe":
      return <Globe className={cls} />;
    case "network":
      return <Network className={cls} />;
    case "dna":
      return <Dna className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
  }
}

export function ResearchPageContent() {
  return (
    <>
      <PageHero
        breadcrumbLabel="Research"
        eyebrow="Research & Innovation"
        title={
          <>
            Advancing thoughtful inquiry across{" "}
            <span className="italic font-medium text-primary">
              interdisciplinary frontiers
            </span>
          </>
        }
        description="EcoWeave Technologies fosters an open academic environment where students explore emerging research domains, test prototype ideas, strengthen analytical writing, and collaborate across disciplines."
        actions={
          <>
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              <span>Share a Research Idea</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#domains"
              className="inline-flex items-center justify-center rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
            >
              Explore Domains
            </a>
            <Link
              href="/research/publications"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-6 py-3.5 text-[0.9rem] font-medium text-secondary transition-colors hover:border-primary hover:text-espresso"
            >
              Publications
            </Link>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_50px_-28px_rgba(31,25,18,0.18)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft-beige text-primary">
                <FlaskConical className="h-5 w-5" />
              </div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Research Culture
              </p>
            </div>
            <p className="mt-4 text-[0.93rem] leading-[1.74] text-secondary">
              Grounded in literature review, reproducible experiments, ethical
              framing, and clear communication—open to undergraduate,
              postgraduate, and independent scholars.
            </p>
          </div>
        }
      />

      {/* Research Domains */}
      <section
        id="domains"
        className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Research Domains"
              title="Areas of ongoing inquiry"
              description="Six thematic pillars guiding literature circles, technical prototypes, and interdisciplinary collaboration."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {RESEARCH_PAGE_DOMAINS.map((domain) => (
              <StaggerItem key={domain.title} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-7 transition-all hover:border-secondary/60 hover:bg-surface">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                    <ResearchIcon name={domain.icon} />
                  </div>
                  <p className="mt-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
                    {domain.subtitle}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.58rem] font-semibold leading-snug text-espresso">
                    {domain.title}
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.74] text-secondary">
                    {domain.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Innovation Projects */}
      <section className="border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Innovation Projects"
              title="Thematic prototype tracks"
              description="Open project directions encouraging collaborative exploration, clean documentation, and practical technical design."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {INNOVATION_INITIATIVES.map((track) => (
              <StaggerItem key={track.code} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-7 sm:p-8">
                  <div className="flex items-center justify-between text-[0.7rem] font-semibold uppercase tracking-[0.18em]">
                    <span className="text-primary">{track.code}</span>
                    <span className="rounded-full border border-border bg-background px-3 py-0.5 text-secondary">
                      {track.domain}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-[1.55rem] font-semibold leading-snug text-espresso">
                    {track.title}
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.74] text-secondary">
                    {track.summary}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Research Opportunities */}
      <section className="border-b border-border bg-soft-beige py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Research Opportunities"
              title="Ways students can contribute"
              description="Whether taking a first step into technical literature or prototyping an applied concept, there are multiple entry points."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-2">
            {RESEARCH_OPPORTUNITIES.map((item, idx) => (
              <StaggerItem key={item.title} className="h-full">
                <article className="flex h-full gap-5 rounded-2xl border border-primary/15 bg-surface p-7">
                  <span className="font-serif text-2xl font-semibold text-primary/70">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-serif text-[1.5rem] font-semibold text-espresso">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[0.92rem] leading-[1.74] text-secondary">
                      {item.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Idea Submission Introduction */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="rounded-2xl border border-border bg-navbar p-8 sm:p-12">
            <FadeIn className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-3">
                <Lightbulb className="h-5 w-5 text-primary" />
                <span className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                  Idea Submission
                </span>
              </div>
              <h2 className="font-serif text-[clamp(1.9rem,3.2vw,2.8rem)] font-semibold leading-[1.15] text-espresso">
                Bring an emerging concept into conversation
              </h2>
              <p className="mt-4 text-[0.96rem] leading-[1.78] text-secondary">
                Students and educators are invited to share early-stage research
                questions, prototype concepts, or interdisciplinary study themes
                for collaborative consideration.
              </p>
            </FadeIn>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {IDEA_SUBMISSION_STEPS.map((step) => (
                <div
                  key={step.index}
                  className="rounded-xl border border-border bg-surface p-6"
                >
                  <span className="font-serif text-xl font-semibold text-primary/75">
                    {step.index}
                  </span>
                  <h3 className="mt-3 font-serif text-[1.35rem] font-semibold text-espresso">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[0.89rem] leading-[1.7] text-secondary">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 text-[0.9rem] font-semibold text-primary transition-colors hover:text-espresso"
              >
                <span>Submit an initial concept note via Contact</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PageCta
        eyebrow="Research Collaboration"
        title="Interested in collaborating on inquiry and innovation?"
        description="Connect with EcoWeave Technologies to discuss study groups, student research concepts, or academic dialogue."
        primaryAction={{ label: "Start a Conversation", href: "/contact" }}
        secondaryAction={{ label: "Register Interest", authMode: "register" }}
      />
    </>
  );
}
