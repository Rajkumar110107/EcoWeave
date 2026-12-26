"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Layers } from "lucide-react";
import {
  COURSE_BENEFITS,
  COURSE_CATEGORIES,
  COURSE_PROCESS,
  FEATURED_COURSES,
  type CourseCategory,
} from "@/lib/pages-data";
import { useAuthModal } from "@/components/auth-context";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

export function CoursesPageContent() {
  const { openAuth } = useAuthModal();
  const [selectedCategory, setSelectedCategory] =
    useState<CourseCategory>("All");

  const visibleCourses =
    selectedCategory === "All"
      ? FEATURED_COURSES
      : FEATURED_COURSES.filter(
          (course) => course.category === selectedCategory
        );

  return (
    <>
      <PageHero
        breadcrumbLabel="Courses"
        eyebrow="Online Learning"
        title={
          <>
            Structured courses built for{" "}
            <span className="italic font-medium text-primary">
              deep comprehension
            </span>
          </>
        }
        description="Explore thoughtfully sequenced curriculum tracks designed to reinforce computational foundations, modern engineering fluency, data literacy, and academic research skills at a calm, sustainable pace."
        actions={
          <>
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              <span>Register for Enrolment</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <a
              href="#featured-courses"
              className="inline-flex items-center justify-center rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
            >
              Browse Courses
            </a>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-surface p-7 shadow-[0_20px_50px_-28px_rgba(31,25,18,0.18)]">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-soft-beige text-primary">
                <BookOpen className="h-5 w-5" />
              </div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Curriculum Design
              </p>
            </div>
            <p className="mt-4 text-[0.93rem] leading-[1.74] text-secondary">
              Courses listed below represent our initial structured curriculum
              catalogue. Full enrolment opens progressively with upcoming
              EcoWeave cohorts.
            </p>
          </div>
        }
      />

      {/* Categories & Featured Courses */}
      <section
        id="featured-courses"
        className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <FadeIn>
              <SectionHeading
                eyebrow="Course Catalogue"
                title="Featured curriculum tracks"
                description="Browse by category to preview foundational, engineering, data, and research-oriented learning pathways."
              />
            </FadeIn>

            <div
              role="tablist"
              aria-label="Filter courses by category"
              className="flex flex-wrap gap-2"
            >
              {COURSE_CATEGORIES.map((category) => {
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

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleCourses.map((course) => (
              <article
                key={course.id}
                className="flex h-full flex-col rounded-2xl border border-border bg-background p-7 transition-all duration-300 hover:-translate-y-1 hover:border-secondary/60 hover:bg-surface hover:shadow-[0_18px_42px_-26px_rgba(31,25,18,0.2)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.72rem] font-semibold tracking-wider text-primary">
                    {course.code}
                  </span>
                  <span className="rounded-full border border-border bg-surface px-3 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {course.category}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-[1.52rem] font-semibold leading-snug text-espresso">
                  {course.title}
                </h3>
                <p className="mt-3 flex-1 text-[0.91rem] leading-[1.74] text-secondary">
                  {course.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {course.modules.map((module) => (
                    <span
                      key={module}
                      className="rounded-md border border-border/80 bg-surface px-2.5 py-1 text-[0.72rem] font-medium text-espresso/85"
                    >
                      {module}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border/80 pt-4 text-xs text-secondary">
                  <span>{course.level}</span>
                  <span className="font-medium text-espresso/80">
                    {course.format}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Benefits */}
      <section className="border-b border-border bg-soft-beige py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
            <FadeIn className="lg:col-span-5">
              <SectionHeading
                eyebrow="Learning Benefits"
                title="Designed for clarity, focus, and retention"
                description="Our course design respects students' time and academic commitments, emphasizing durable conceptual mastery."
              />
            </FadeIn>

            <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {COURSE_BENEFITS.map((benefit) => (
                <StaggerItem key={benefit.title} className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-primary/15 bg-surface p-6">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <h3 className="mt-4 font-serif text-[1.4rem] font-semibold text-espresso">
                      {benefit.title}
                    </h3>
                    <p className="mt-2.5 text-[0.9rem] leading-[1.72] text-secondary">
                      {benefit.description}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* Learning Process */}
      <section className="border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
          <FadeIn>
            <SectionHeading
              eyebrow="Learning Process"
              title="How EcoWeave courses unfold"
              align="center"
            />
          </FadeIn>

          <StaggerGroup className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COURSE_PROCESS.map((step) => (
              <StaggerItem key={step.number} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl font-semibold text-primary/75">
                      {step.number}
                    </span>
                    <Layers className="h-4 w-4 text-secondary/70" />
                  </div>
                  <h3 className="mt-5 font-serif text-[1.45rem] font-semibold text-espresso">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.72] text-secondary">
                    {step.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <PageCta
        eyebrow="Course Enrolment"
        title="Stay informed as new course cohorts open"
        description="Create your EcoWeave profile to register enrolment interest across upcoming technical and academic tracks."
        primaryAction={{ label: "Register Interest", authMode: "register" }}
        secondaryAction={{ label: "Explore Internships", href: "/internships" }}
      />
    </>
  );
}
