"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Cpu, Globe, Leaf, Network } from "lucide-react";
import {
  INNOVATION_INITIATIVES,
  RESEARCH_DOMAINS,
  type ResearchDomain,
} from "@/lib/site-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

function DomainIcon({
  name,
  className,
}: {
  name: ResearchDomain["icon"];
  className?: string;
}) {
  const cls = cn("h-5 w-5", className);
  switch (name) {
    case "leaf":
      return <Leaf className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "globe":
      return <Globe className={cls} />;
    case "network":
      return <Network className={cls} />;
  }
}

export function ResearchSection() {
  const [selectedId, setSelectedId] = useState<string>(RESEARCH_DOMAINS[0].id);
  const activeDomain =
    RESEARCH_DOMAINS.find((domain) => domain.id === selectedId) ??
    RESEARCH_DOMAINS[0];

  return (
    <section
      id="research"
      className="relative scroll-mt-20 overflow-hidden border-b border-border bg-surface py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle decorative woven arc */}
      <svg
        viewBox="0 0 600 600"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-12 h-[520px] w-[520px] opacity-40"
      >
        <circle cx="300" cy="300" r="240" stroke="#E6DED2" strokeWidth="1" />
        <circle cx="300" cy="300" r="180" stroke="#F3E2C1" strokeWidth="1.2" />
        <circle cx="300" cy="300" r="120" stroke="#E6DED2" strokeWidth="1" strokeDasharray="4 6" />
      </svg>

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <SectionHeading
            eyebrow="Research & Innovation"
            title="Exploring open questions across emerging domains"
            description="Our research ecosystem encourages students to investigate real technical and societal problems through literature review, structured experimentation, and thoughtful engineering prototypes."
          />
        </FadeIn>

        {/* Interactive research domain explorer */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div
            role="tablist"
            aria-label="Research domains"
            className="flex flex-col gap-3 lg:col-span-5"
          >
            {RESEARCH_DOMAINS.map((domain) => {
              const isSelected = domain.id === activeDomain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(domain.id)}
                  className={cn(
                    "group flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all duration-250 sm:p-5",
                    isSelected
                      ? "border-primary bg-background shadow-[0_12px_30px_-20px_rgba(31,25,18,0.28)]"
                      : "border-border bg-surface hover:border-secondary/50 hover:bg-navbar"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        isSelected
                          ? "border-primary/30 bg-primary text-surface"
                          : "border-border bg-soft-beige/60 text-primary group-hover:bg-champagne/60"
                      )}
                    >
                      <DomainIcon name={domain.icon} className="h-[18px] w-[18px]" />
                    </div>
                    <div>
                      <p className="font-serif text-[1.28rem] font-semibold leading-snug text-espresso">
                        {domain.title}
                      </p>
                      <p className="mt-0.5 text-[0.76rem] text-secondary">
                        {domain.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform",
                      isSelected
                        ? "translate-x-0.5 text-primary"
                        : "text-secondary/60 group-hover:translate-x-0.5"
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-background p-7 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDomain.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-champagne/55 text-primary">
                        <DomainIcon name={activeDomain.icon} />
                      </div>
                      <div>
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                          Research Domain
                        </p>
                        <h3 className="font-serif text-[1.85rem] font-semibold leading-tight text-espresso">
                          {activeDomain.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 text-[0.98rem] leading-[1.82] text-secondary">
                    {activeDomain.description}
                  </p>

                  <div className="mt-8">
                    <p className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                      Key Inquiry Areas
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {activeDomain.focusAreas.map((area) => (
                        <div
                          key={area}
                          className="rounded-xl border border-border bg-surface px-4 py-3.5"
                        >
                          <span
                            className="mb-2 block h-1 w-6 rounded-full bg-primary/50"
                            aria-hidden="true"
                          />
                          <p className="text-[0.84rem] font-medium leading-snug text-espresso">
                            {area}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <p className="mt-8 border-t border-border/80 pt-5 text-[0.82rem] leading-relaxed text-secondary">
                Research cohorts welcome undergraduate, postgraduate, and
                independent learners seeking collaborative inquiry and clear
                documentation practices.
              </p>
            </div>
          </div>
        </div>

        {/* Innovation initiatives */}
        <div className="mt-20">
          <FadeIn className="mb-8 flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                Innovation Focus
              </p>
              <h3 className="mt-2 font-serif text-[1.95rem] font-semibold leading-tight text-espresso">
                Collaborative project tracks
              </h3>
            </div>
            <p className="max-w-sm text-sm text-secondary">
              Ongoing thematic directions guiding student prototypes and study
              groups.
            </p>
          </FadeIn>

          <StaggerGroup className="grid gap-6 md:grid-cols-3">
            {INNOVATION_INITIATIVES.map((track) => (
              <StaggerItem key={track.code} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-navbar p-6 transition-colors hover:border-secondary/50 sm:p-7">
                  <div className="flex items-center justify-between text-[0.7rem] font-semibold uppercase tracking-[0.18em]">
                    <span className="text-primary">{track.code}</span>
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-secondary">
                      {track.domain}
                    </span>
                  </div>
                  <h4 className="mt-5 font-serif text-[1.45rem] font-semibold leading-snug text-espresso">
                    {track.title}
                  </h4>
                  <p className="mt-3 text-[0.9rem] leading-[1.74] text-secondary">
                    {track.summary}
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
