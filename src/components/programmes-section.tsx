"use client";

import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FlaskConical,
  Users,
} from "lucide-react";
import { PROGRAMMES, type ProgrammeItem } from "@/lib/site-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { SectionHeading } from "@/components/section-heading";

function ProgrammeIcon({ name }: { name: ProgrammeItem["icon"] }) {
  const iconClass = "h-5 w-5";
  switch (name) {
    case "briefcase":
      return <Briefcase className={iconClass} />;
    case "book-open":
      return <BookOpen className={iconClass} />;
    case "flask":
      return <FlaskConical className={iconClass} />;
    case "users":
      return <Users className={iconClass} />;
  }
}

export function ProgrammesSection() {
  return (
    <section
      id="programmes"
      className="scroll-mt-20 border-b border-border bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <FadeIn className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Our Programmes"
            title="Pathways crafted for disciplined growth"
            description="Four complementary pillars designed to support learners from foundational coursework through mentored projects, research exploration, and campus leadership."
          />
          <p className="max-w-xs text-sm leading-relaxed text-secondary lg:text-right">
            Select any pillar below to learn how participation works across our
            academic and technical tracks.
          </p>
        </FadeIn>

        <StaggerGroup className="mt-14 grid gap-6 md:grid-cols-2 lg:gap-7">
          {PROGRAMMES.map((programme) => (
            <StaggerItem key={programme.id} className="h-full">
              <article
                id={programme.id}
                className="group flex h-full scroll-mt-28 flex-col rounded-2xl border border-border bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-secondary/60 hover:shadow-[0_20px_48px_-26px_rgba(31,25,18,0.22)] target:border-primary target:ring-2 target:ring-accent sm:p-9"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-soft-beige/70 text-primary transition-colors duration-300 group-hover:border-primary/30 group-hover:bg-champagne/60">
                    <ProgrammeIcon name={programme.icon} />
                  </div>
                  <span className="font-serif text-xl font-medium text-secondary/70">
                    {programme.index}
                  </span>
                </div>

                <p className="mt-6 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  {programme.eyebrow}
                </p>
                <h3 className="mt-2 font-serif text-[1.78rem] font-semibold leading-[1.18] text-espresso">
                  {programme.title}
                </h3>

                <p className="mt-4 flex-1 text-[0.95rem] leading-[1.76] text-secondary">
                  {programme.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {programme.highlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-border/90 bg-background px-3 py-1 text-[0.75rem] font-medium text-espresso/85"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="mt-7 border-t border-border/80 pt-5">
                  <a
                    href={programme.href}
                    className="inline-flex items-center gap-2 text-[0.86rem] font-semibold text-primary transition-colors hover:text-espresso"
                  >
                    <span>{programme.linkLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
