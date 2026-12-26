"use client";

import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Dna,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  INTERNSHIP_BENEFITS,
  INTERNSHIP_CATEGORIES,
  INTERNSHIP_DOMAINS,
  INTERNSHIP_DURATIONS,
  INTERNSHIP_ELIGIBILITY,
  INTERNSHIP_PROCESS,
  type InternshipCategory,
  type InternshipDomain,
} from "@/lib/pages-data";
import { useAuthModal } from "@/components/auth-context";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

function DomainIcon({ name }: { name: InternshipDomain["icon"] }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "brain":
      return <BrainCircuit className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "chart":
      return <BarChart3 className={cls} />;
    case "radio":
      return <Radio className={cls} />;
    case "code":
      return <Code2 className={cls} />;
    case "bot":
      return <Bot className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
    case "dna":
      return <Dna className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
  }
}

export function InternshipsPageContent() {
  const { openAuth } = useAuthModal();
  const [selectedCategory, setSelectedCategory] =
    useState<InternshipCategory>("All");

  const visibleDomains =
    selectedCategory === "All"
      ? INTERNSHIP_DOMAINS
      : INTERNSHIP_DOMAINS.filter(
          (domain) => domain.category === selectedCategory
        );

  return (
    <>
      <PageHero
        breadcrumbLabel="Internships"
        eyebrow="Internship Programmes"
        title={
          <>
            Structured internships grounded in{" "}
            <span className="italic font-medium text-primary">
              real project practice
            </span>
          </>
        }
        description="Explore applied, remote-first internship domains designed to help students strengthen technical execution, engineering documentation, and analytical thinking under guided mentorship."
        actions={
          <>
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              <span>Apply / Register Interest</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <a
              href="#domains"
              className="inline-flex items-center justify-center rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
            >
              Browse Domains
            </a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_50px_-28px_rgba(31,25,18,0.18)]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
              Programme Snapshot
            </p>
            <dl className="mt-5 divide-y divide-border/80 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-secondary">Format</dt>
                <dd className="font-semibold text-espresso">Remote-First</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-secondary">Approach</dt>
                <dd className="font-semibold text-espresso">Project &amp; Mentor Guided</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-secondary">Core Tracks</dt>
                <dd className="font-semibold text-espresso">Nine Disciplines</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-secondary">Typical Length</dt>
                <dd className="font-semibold text-espresso">4 to 12 Weeks</dd>
              </div>
            </dl>
          </div>
        }
      />

      {/* Internship Domains */}
      <section
        id="domains"
        className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <FadeIn>
              <SectionHeading
                eyebrow="Internship Domains"
                title="Nine disciplines to explore"
                description="Filter tracks by area to review descriptions and core topic focus across computing, engineering, and applied sciences."
              />
            </FadeIn>

            <div
              role="tablist"
              aria-label="Filter internship domains"
              className="flex flex-wrap gap-2"
            >
              {INTERNSHIP_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-[0.78rem] font-medium transition-colors",
                      active
                        ? "border-primary bg-primary text-surface"
                        : "border-border bg-background text-secondary hover:border-primary/50 hover:text-espresso"
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDomains.map((domain) => (
              <article
                key={domain.id}
                className="group flex h-full flex-col rounded-2xl border border-border bg-background p-7 transition-all duration-300 hover:-translate-y-1 hover:border-secondary/60 hover:bg-surface hover:shadow-[0_18px_44px_-26px_rgba(31,25,18,0.22)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary transition-colors group-hover:border-primary/25 group-hover:bg-champagne/60">
                    <DomainIcon name={domain.icon} />
                  </div>
                  <span className="rounded-full border border-border bg-surface px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {domain.category}
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-[1.6rem] font-semibold leading-snug text-espresso">
                  {domain.title}
                </h3>
                <p className="mt-3 flex-1 text-[0.92rem] leading-[1.74] text-secondary">
                  {domain.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-border/80 pt-5">
                  {domain.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-md border border-border/80 bg-surface px-2.5 py-1 text-[0.72rem] font-medium text-espresso/85"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Internship Benefits"
              title="What participants gain"
              description="Our tracks are structured to leave students with deeper technical judgment and clear, reviewable work."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {INTERNSHIP_BENEFITS.map((benefit, idx) => (
              <StaggerItem key={benefit.title} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-7">
                  <span className="font-serif text-xl font-semibold text-primary/70">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-3 font-serif text-[1.48rem] font-semibold text-espresso">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.74] text-secondary">
                    {benefit.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Eligibility & Duration */}
      <section className="border-b border-border bg-soft-beige py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <FadeIn className="lg:col-span-6">
              <SectionHeading
                eyebrow="Eligibility"
                title="Who can participate"
                description="We welcome dedicated learners who value consistency, curiosity, and honest technical effort."
              />

              <ul className="mt-8 space-y-4">
                {INTERNSHIP_ELIGIBILITY.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3.5 rounded-xl border border-primary/15 bg-surface px-5 py-4 text-[0.93rem] leading-[1.68] text-espresso"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </FadeIn>

            <FadeIn delay={0.1} className="lg:col-span-6">
              <SectionHeading
                eyebrow="Duration Information"
                title="Flexible track timeframes"
                description="Indicative track durations allow students to align internship participation comfortably with academic schedules."
              />

              <div className="mt-8 space-y-4">
                {INTERNSHIP_DURATIONS.map((item) => (
                  <article
                    key={item.label}
                    className="rounded-xl border border-primary/15 bg-surface p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif text-[1.45rem] font-semibold text-espresso">
                        {item.label}
                      </h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-champagne/65 px-3 py-1 text-[0.74rem] font-semibold text-espresso">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {item.duration}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.74rem] font-medium uppercase tracking-[0.14em] text-secondary">
                      {item.format}
                    </p>
                    <p className="mt-3 text-[0.91rem] leading-[1.72] text-secondary">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Internship Process */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Internship Process"
              title="From selection to completion"
              align="center"
            />
          </FadeIn>

          <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {INTERNSHIP_PROCESS.map((stage) => (
              <StaggerItem key={stage.step} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-6">
                  <span className="inline-flex w-fit rounded-full border border-border bg-champagne/65 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.16em] text-espresso">
                    STAGE {stage.step}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.35rem] font-semibold leading-snug text-espresso">
                    {stage.title}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-[1.7] text-secondary">
                    {stage.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <PageCta
        eyebrow="Internship Applications"
        title="Ready to apply your learning in a structured domain?"
        description="Register your interest to be notified as upcoming EcoWeave internship cohorts open across your preferred discipline."
        primaryAction={{ label: "Register Your Interest", authMode: "register" }}
        secondaryAction={{ label: "Ask a Question", href: "/contact" }}
      />
    </>
  );
}
