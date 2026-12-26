"use client";

import { Building2, GraduationCap, Layers, Microscope } from "lucide-react";
import { WHY_ECOWEAVE, type WhyPillar } from "@/lib/site-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { SectionHeading } from "@/components/section-heading";

function WhyIcon({ name }: { name: WhyPillar["icon"] }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "layers":
      return <Layers className={cls} />;
    case "building":
      return <Building2 className={cls} />;
    case "microscope":
      return <Microscope className={cls} />;
    case "graduation":
      return <GraduationCap className={cls} />;
  }
}

export function WhyEcoWeaveSection() {
  return (
    <section
      id="why-ecoweave"
      className="scroll-mt-20 border-b border-border bg-soft-beige py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Sticky left editorial anchor */}
          <FadeIn className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow="Why EcoWeave"
                title="Built on substance, mentorship, and lasting relevance"
                description="Rather than chasing fleeting trends, EcoWeave emphasizes structured foundations, thoughtful collaboration, and steady professional maturity."
              />

              <div className="mt-9 rounded-2xl border border-primary/15 bg-surface/75 p-6 backdrop-blur-xs">
                <p className="font-serif text-[1.28rem] italic leading-relaxed text-espresso">
                  &ldquo;True technical confidence grows where clear theory,
                  guided practice, and open inquiry reinforce one another.&rdquo;
                </p>
                <p className="mt-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                  EcoWeave Educational Philosophy
                </p>
              </div>
            </div>
          </FadeIn>

          {/* Right hairline-divided matrix */}
          <StaggerGroup className="divide-y divide-primary/15 border-y border-primary/15 lg:col-span-7">
            {WHY_ECOWEAVE.map((pillar) => (
              <StaggerItem key={pillar.index}>
                <div className="group flex flex-col gap-5 py-8 transition-colors sm:flex-row sm:items-start sm:gap-7 sm:py-9">
                  <div className="flex shrink-0 items-center gap-4 sm:w-28 sm:flex-col sm:items-start sm:gap-3">
                    <span className="font-serif text-2xl font-semibold text-primary/75">
                      {pillar.index}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/15 bg-surface text-primary transition-colors group-hover:border-primary/40 group-hover:bg-champagne/55">
                      <WhyIcon name={pillar.icon} />
                    </div>
                  </div>

                  <div className="flex-1">
                    <h3 className="font-serif text-[1.6rem] font-semibold leading-tight text-espresso">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 max-w-[54ch] text-[0.95rem] leading-[1.78] text-secondary">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
