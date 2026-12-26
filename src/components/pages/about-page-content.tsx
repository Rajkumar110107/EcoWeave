"use client";

import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Eye,
  Handshake,
  Layers,
  Sparkles,
  Target,
} from "lucide-react";
import {
  ABOUT_APPROACH,
  ABOUT_CORE_VALUES,
  ABOUT_FOCUS_AREAS,
} from "@/lib/pages-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";

export function AboutPageContent() {
  return (
    <>
      <PageHero
        breadcrumbLabel="About"
        eyebrow="About EcoWeave Technologies"
        title={
          <>
            A thoughtful space where{" "}
            <span className="italic font-medium text-primary">
              scholarship and technology
            </span>{" "}
            meet
          </>
        }
        description="EcoWeave Technologies is an academic and technology-focused organization dedicated to helping students move from foundational curiosity to disciplined practice, collaborative research, and purposeful leadership."
        actions={
          <>
            <Link
              href="/internships"
              className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              <span>Explore Internships</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
            >
              Connect With Us
            </Link>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_50px_-28px_rgba(31,25,18,0.18)]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
              Organizational Identity
            </p>
            <p className="mt-3 font-serif text-[1.45rem] italic leading-snug text-espresso">
              &ldquo;Empowering Innovation. Connecting Knowledge. Building
              Futures.&rdquo;
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5 text-xs">
              <div className="rounded-lg bg-background px-3.5 py-2.5">
                <p className="font-semibold text-espresso">Format</p>
                <p className="mt-0.5 text-secondary">Remote-First Collective</p>
              </div>
              <div className="rounded-lg bg-background px-3.5 py-2.5">
                <p className="font-semibold text-espresso">Focus</p>
                <p className="mt-0.5 text-secondary">Education &amp; Innovation</p>
              </div>
            </div>
          </div>
        }
      />

      {/* Who We Are */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <FadeIn className="lg:col-span-5">
              <SectionHeading
                eyebrow="Who We Are"
                title="Built for learners who value depth over noise"
              />
            </FadeIn>
            <FadeIn delay={0.08} className="space-y-5 text-[1rem] leading-[1.82] text-secondary lg:col-span-7">
              <p>
                Founded with the conviction that academic learning and modern
                technology belong in close conversation, EcoWeave Technologies
                serves students, emerging researchers, and early-career builders
                seeking structured, calm, and rigorous growth environments.
              </p>
              <p>
                Rather than offering rushed shortcuts or overcrowded platforms,
                we design clearly framed learning tracks, project-led
                internships, research inquiry groups, and student leadership
                pathways that respect both intellectual depth and practical
                relevance.
              </p>
              <p>
                Our remote-first structure allows learners from varied academic
                institutions to connect, exchange perspectives, document their
                work thoughtfully, and build lasting technical confidence.
              </p>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <StaggerGroup className="grid gap-6 md:grid-cols-2 lg:gap-8">
            <StaggerItem>
              <article className="relative h-full overflow-hidden rounded-2xl border border-border bg-surface p-8 sm:p-10">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-primary"
                />
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-soft-beige text-primary">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                      Purpose
                    </p>
                    <h2 className="font-serif text-[2rem] font-semibold leading-tight text-espresso">
                      Our Mission
                    </h2>
                  </div>
                </div>
                <p className="mt-6 text-[0.98rem] leading-[1.82] text-secondary">
                  To broaden access to structured technical education, guided
                  internships, and collaborative research so students can
                  transform foundational knowledge into disciplined, ethical, and
                  practical contributions across technology and society.
                </p>
              </article>
            </StaggerItem>

            <StaggerItem>
              <article className="relative h-full overflow-hidden rounded-2xl border border-border bg-navbar p-8 sm:p-10">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1 bg-secondary"
                />
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary">
                    <Eye className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                      Direction
                    </p>
                    <h2 className="font-serif text-[2rem] font-semibold leading-tight text-espresso">
                      Our Vision
                    </h2>
                  </div>
                </div>
                <p className="mt-6 text-[0.98rem] leading-[1.82] text-secondary">
                  To nurture an interconnected academic and technology ecosystem
                  where curiosity, shared scholarship, and responsible
                  engineering empower emerging generations to build resilient,
                  inclusive, and sustainable futures.
                </p>
              </article>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-b border-border bg-soft-beige py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Core Values"
              title="Principles guiding every programme"
              description="Our culture is grounded in four commitments that shape how we teach, collaborate, and evaluate work."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_CORE_VALUES.map((value) => (
              <StaggerItem key={value.index} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-primary/15 bg-surface p-6 sm:p-7">
                  <span className="font-serif text-2xl font-semibold text-primary/70">
                    {value.index}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.5rem] font-semibold leading-snug text-espresso">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-[0.91rem] leading-[1.74] text-secondary">
                    {value.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Approach to Education & Innovation */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Our Approach"
              title="How we connect education and innovation"
              description="Every EcoWeave initiative follows a calm three-stage rhythm moving students from clear understanding toward thoughtful execution."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 divide-y divide-border border-y border-border">
            {ABOUT_APPROACH.map((item, idx) => {
              const Icon = idx === 0 ? Layers : idx === 1 ? Target : Sparkles;
              return (
                <StaggerItem key={item.phase}>
                  <div className="grid gap-5 py-8 md:grid-cols-12 md:items-center md:gap-8">
                    <div className="flex items-center gap-4 md:col-span-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                          Stage 0{idx + 1}
                        </p>
                        <p className="font-serif text-[1.45rem] font-semibold text-espresso">
                          {item.phase}
                        </p>
                      </div>
                    </div>
                    <div className="md:col-span-8">
                      <h3 className="text-[1.02rem] font-semibold text-espresso">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-[62ch] text-[0.95rem] leading-[1.76] text-secondary">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* Focus Areas */}
      <section className="border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Focus Areas"
              title="Four interconnected pillars"
              description="Each area reinforces the others, giving students clear avenues to learn, apply, research, and lead."
            />
          </FadeIn>

          <StaggerGroup className="mt-12 grid gap-6 md:grid-cols-2">
            {ABOUT_FOCUS_AREAS.map((area) => (
              <StaggerItem key={area.title} className="h-full">
                <article className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-7 transition-all hover:border-secondary/60 hover:shadow-[0_18px_42px_-26px_rgba(31,25,18,0.2)] sm:p-8">
                  <h3 className="font-serif text-[1.65rem] font-semibold text-espresso">
                    {area.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[0.94rem] leading-[1.76] text-secondary">
                    {area.description}
                  </p>
                  <div className="mt-6 border-t border-border/80 pt-5">
                    <Link
                      href={area.href}
                      className="inline-flex items-center gap-2 text-[0.86rem] font-semibold text-primary transition-colors hover:text-espresso"
                    >
                      <span>{area.linkLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Student & Industry Collaboration */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn className="rounded-2xl border border-border bg-navbar p-8 sm:p-12 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="mb-4 inline-flex items-center gap-3">
                  <Handshake className="h-5 w-5 text-primary" />
                  <span className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                    Collaboration Model
                  </span>
                </div>
                <h2 className="font-serif text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-[1.15] text-espresso">
                  Student curiosity aligned with practical standards
                </h2>
                <p className="mt-5 text-[0.97rem] leading-[1.8] text-secondary">
                  We design our tracks to reflect how thoughtful technical teams
                  actually operate — emphasizing clear problem framing, versioned
                  workflows, constructive review, accessible design, and honest
                  documentation. As EcoWeave expands, we welcome open dialogue
                  with educators, student societies, and technology mentors
                  interested in collaborative academic initiatives.
                </p>
              </div>
              <div className="space-y-3 lg:col-span-5">
                {[
                  "Structured peer review and constructive critique",
                  "Real-world engineering and documentation habits",
                  "Open dialogue with educators and campus groups",
                  "Emphasis on ethical, maintainable outcomes",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 text-[0.88rem] font-medium text-espresso"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      <PageCta
        eyebrow="Join the Collective"
        title="Begin your journey with EcoWeave Technologies"
        description="Explore our internships, online learning paths, research domains, or student leadership community."
        primaryAction={{ label: "Register Interest", authMode: "register" }}
        secondaryAction={{ label: "Contact Our Team", href: "/contact" }}
      />
    </>
  );
}
