"use client";

import { Compass, Eye } from "lucide-react";
import { ETHOS_VALUES } from "@/lib/site-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { SectionHeading } from "@/components/section-heading";

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial introduction */}
          <FadeIn className="lg:col-span-6">
            <SectionHeading
              eyebrow="About EcoWeave"
              title="Bridging academic curiosity with purposeful technology"
            />
            <div className="mt-7 space-y-5 text-[1rem] leading-[1.82] text-secondary">
              <p>
                EcoWeave Technologies is an educational and technology-driven
                organization dedicated to cultivating thoughtful, capable
                builders and researchers. We believe meaningful learning emerges
                when rigorous academic foundations are woven directly into
                collaborative, real-world practice.
              </p>
              <p>
                By bringing together structured internships, accessible online
                courses, open research domains, and a student ambassador
                network, EcoWeave offers a calm, focused environment where
                learners can deepen their craft, explore interdisciplinary
                questions, and grow with purpose.
              </p>
            </div>

            <div className="mt-9 border-t border-border pt-7">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                Guiding Ethos
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {ETHOS_VALUES.map((value) => (
                  <span
                    key={value}
                    className="rounded-full border border-border bg-background px-4 py-1.5 text-[0.78rem] font-medium text-espresso"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Right mission & vision panels */}
          <StaggerGroup className="flex flex-col justify-center gap-6 lg:col-span-6">
            <StaggerItem>
              <article className="relative overflow-hidden rounded-2xl border border-border bg-background p-7 sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-primary"
                />
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                      Direction
                    </p>
                    <h3 className="font-serif text-[1.65rem] font-semibold leading-tight text-espresso">
                      Our Mission
                    </h3>
                  </div>
                </div>
                <p className="mt-5 text-[0.96rem] leading-[1.78] text-secondary">
                  To widen access to meaningful technical education, guided
                  internships, and collaborative research so students can
                  translate foundational knowledge into disciplined, practical
                  impact across technology and society.
                </p>
              </article>
            </StaggerItem>

            <StaggerItem>
              <article className="relative overflow-hidden rounded-2xl border border-border bg-navbar p-7 sm:p-9">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-secondary"
                />
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                    <Eye className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                      Horizon
                    </p>
                    <h3 className="font-serif text-[1.65rem] font-semibold leading-tight text-espresso">
                      Our Vision
                    </h3>
                  </div>
                </div>
                <p className="mt-5 text-[0.96rem] leading-[1.78] text-secondary">
                  To cultivate an interconnected academic and technological
                  ecosystem where curiosity, ethical engineering, and shared
                  scholarship empower the next generation to shape resilient and
                  inclusive futures.
                </p>
              </article>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
