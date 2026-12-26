"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Users,
} from "lucide-react";
import {
  AMBASSADOR_ACTIVITIES,
  AMBASSADOR_BENEFITS,
  AMBASSADOR_ELIGIBILITY,
  AMBASSADOR_RESPONSIBILITIES,
  AMBASSADOR_SELECTION,
} from "@/lib/pages-data";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";

export function AmbassadorPageContent() {
  return (
    <>
      <PageHero
        breadcrumbLabel="Ambassador Programme"
        eyebrow="Student Ambassador Programme"
        title={
          <>
            Lead thoughtful learning communities{" "}
            <span className="italic font-medium text-primary">
              on your campus
            </span>
          </>
        }
        description="The EcoWeave Student Ambassador Programme connects engaged students who foster peer curiosity, coordinate collaborative learning initiatives, and bridge academic campuses with our technology collective."
        actions={
          <>
            <Link
              href="/ambassador/apply"
              className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              <span>Apply to Join</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#selection"
              className="inline-flex items-center justify-center rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
            >
              Selection Process
            </a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_50px_-28px_rgba(31,25,18,0.18)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft-beige text-primary">
                <Users className="h-5 w-5" />
              </div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Fellowship Spirit
              </p>
            </div>
            <p className="mt-4 text-[0.93rem] leading-[1.74] text-secondary">
              Built for students who enjoy mentoring peers, organizing calm and
              purposeful discussions, and representing academic integrity within
              their institution.
            </p>
          </div>
        }
      />

      {/* Responsibilities & Benefits */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
            <div>
              <FadeIn>
                <SectionHeading
                  eyebrow="Responsibilities"
                  title="How ambassadors contribute"
                  description="Clear, manageable commitments designed to complement academic schedules."
                />
              </FadeIn>
              <StaggerGroup className="mt-8 space-y-4">
                {AMBASSADOR_RESPONSIBILITIES.map((item) => (
                  <StaggerItem key={item.title}>
                    <article className="rounded-2xl border border-border bg-background p-6">
                      <div className="flex items-center gap-3">
                        <Compass className="h-4 w-4 shrink-0 text-primary" />
                        <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[0.91rem] leading-[1.72] text-secondary">
                        {item.description}
                      </p>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>

            <div>
              <FadeIn delay={0.08}>
                <SectionHeading
                  eyebrow="Benefits"
                  title="What you cultivate"
                  description="Practical leadership growth, shared learning, and formal acknowledgment."
                />
              </FadeIn>
              <StaggerGroup className="mt-8 space-y-4">
                {AMBASSADOR_BENEFITS.map((item) => (
                  <StaggerItem key={item.title}>
                    <article className="rounded-2xl border border-border bg-navbar p-6">
                      <div className="flex items-center gap-3">
                        <Award className="h-4 w-4 shrink-0 text-primary" />
                        <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[0.91rem] leading-[1.72] text-secondary">
                        {item.description}
                      </p>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </div>
        </div>
      </section>

      {/* Eligibility & Activities */}
      <section className="border-b border-border bg-soft-beige py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <FadeIn className="lg:col-span-6">
              <SectionHeading
                eyebrow="Eligibility"
                title="Who should apply"
              />
              <ul className="mt-8 space-y-4">
                {AMBASSADOR_ELIGIBILITY.map((item) => (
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

            <FadeIn delay={0.08} className="lg:col-span-6">
              <SectionHeading
                eyebrow="Ambassador Activities"
                title="Campus initiatives in action"
              />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {AMBASSADOR_ACTIVITIES.map((activity) => (
                  <article
                    key={activity.label}
                    className="rounded-xl border border-primary/15 bg-surface p-6"
                  >
                    <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">
                      {activity.label}
                    </h3>
                    <p className="mt-2.5 text-[0.89rem] leading-[1.7] text-secondary">
                      {activity.description}
                    </p>
                  </article>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Selection Process */}
      <section
        id="selection"
        className="scroll-mt-20 border-b border-border bg-background py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Selection Process"
              title="A transparent four-step review"
              align="center"
            />
          </FadeIn>

          <StaggerGroup className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {AMBASSADOR_SELECTION.map((stage) => (
              <StaggerItem key={stage.number} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7">
                  <span className="inline-flex w-fit rounded-full border border-border bg-champagne/65 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.16em] text-espresso">
                    STEP {stage.number}
                  </span>
                  <h3 className="mt-4 font-serif text-[1.45rem] font-semibold text-espresso">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.72] text-secondary">
                    {stage.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-[960px] px-5 sm:px-8">
          <FadeIn>
            <SectionHeading
              eyebrow="FAQ"
              title="Frequently asked questions"
              align="center"
            />
          </FadeIn>
          <div className="mt-10 space-y-4">
            {[
              {
                q: "Who can submit an ambassador application?",
                a: "Any registered student enrolled in an undergraduate or postgraduate programme who is motivated to foster academic and technical peer learning on campus.",
              },
              {
                q: "Can I save my application as a draft before submitting?",
                a: "Yes. Once signed in, visit the Ambassador Application page to save drafts, attach supporting documents, and submit when ready.",
              },
              {
                q: "How are ambassador achievements and certificates verified?",
                a: "Approved programme completions and recognitions are issued by administrators with unique verification codes accessible through our public certificate verification page.",
              },
            ].map((item) => (
              <article
                key={item.q}
                className="rounded-2xl border border-border bg-background p-6"
              >
                <h3 className="font-serif text-[1.28rem] font-semibold text-espresso">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PageCta
        eyebrow="Ambassador Applications"
        title="Represent curiosity and collaboration at your institution"
        description="Submit your application through your EcoWeave account or register to get started."
        primaryAction={{ label: "Start Application", href: "/ambassador/apply" }}
        secondaryAction={{ label: "Contact Us", href: "/contact" }}
      />
    </>
  );
}
