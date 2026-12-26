"use client";

import { Award, Search, Sparkles, UserPlus } from "lucide-react";
import { HOW_IT_WORKS_STEPS, type WorkflowStep } from "@/lib/site-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { SectionHeading } from "@/components/section-heading";

function StepIcon({ name }: { name: WorkflowStep["icon"] }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "user-plus":
      return <UserPlus className={cls} />;
    case "search":
      return <Search className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "award":
      return <Award className={cls} />;
  }
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-border bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <SectionHeading
            eyebrow="How It Works"
            title="A clear pathway from curiosity to recognition"
            description="Joining EcoWeave follows a straightforward four-stage progression designed to keep learners oriented and supported at every step."
            align="center"
          />
        </FadeIn>

        <div className="relative mt-16">
          {/* Desktop horizontal connecting hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-7 right-[12%] left-[12%] hidden h-px bg-border lg:block"
          />

          <StaggerGroup className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <StaggerItem key={step.number} className="relative h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:border-secondary/50 hover:shadow-[0_16px_38px_-24px_rgba(31,25,18,0.2)] sm:p-7 lg:border-transparent lg:bg-transparent lg:p-0 lg:text-center lg:hover:border-transparent lg:hover:shadow-none">
                  <div className="relative z-10 flex items-center gap-4 lg:mx-auto lg:flex-col lg:gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-surface text-primary shadow-[0_6px_18px_-10px_rgba(31,25,18,0.22)]">
                      <StepIcon name={step.icon} />
                    </div>
                    <span className="inline-flex rounded-full border border-border bg-champagne/65 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.16em] text-espresso">
                      STEP {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-[1.48rem] font-semibold leading-snug text-espresso lg:mt-6">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.74] text-secondary lg:mx-auto lg:max-w-[26ch]">
                    {step.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
