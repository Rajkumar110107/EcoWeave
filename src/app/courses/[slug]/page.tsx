import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, Clock, Lock, User } from "lucide-react";
import { PageFrame } from "@/components/page-frame";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Course Details — EcoWeave Technologies",
};

async function CourseDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const course = await prisma.course.findFirst({
    where: {
      OR: [{ slug }, { code: slug.toUpperCase() }],
      isPublished: true,
      status: "PUBLISHED",
    },
    include: {
      instructor: {
        select: {
          name: true,
          profile: { select: { qualification: true, institution: true, bio: true } },
        },
      },
      modules: {
        where: { isDraft: false },
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            where: { isDraft: false },
            orderBy: { orderIndex: "asc" },
            select: { id: true, title: true, lessonType: true, durationMinutes: true },
          },
        },
      },
      lessons: {
        where: { isDraft: false, moduleId: null },
        orderBy: { orderIndex: "asc" },
        select: { id: true, title: true, lessonType: true, durationMinutes: true },
      },
      _count: { select: { enrollments: true } },
    },
  });

  if (!course) {
    notFound();
  }

  const isFull =
    course.enrollmentLimit !== null &&
    course._count.enrollments >= course.enrollmentLimit;

  const ctaHref = course.isFree || course.priceCents === 0
    ? "/student/my-courses"
    : `/checkout?courseId=${encodeURIComponent(course.id)}`;

  return (
    <section className="bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <Link href="/courses" className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-secondary hover:text-espresso">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Courses</span>
        </Link>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-primary">{course.code}</span>
                <span className="rounded-full border border-border bg-surface px-3 py-0.5 text-secondary">
                  {course.category}
                </span>
                <span className="rounded-full border border-border bg-surface px-3 py-0.5 text-secondary">
                  {course.level}
                </span>
              </div>
              <h1 className="mt-3 font-serif text-[clamp(2.1rem,4vw,3.3rem)] font-semibold leading-tight text-espresso">
                {course.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-secondary">
                {course.description}
              </p>
            </div>

            {course.outcomes && (
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
                  Learning Outcomes
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-secondary">
                  {course.outcomes}
                </p>
              </div>
            )}

            {course.prerequisites && (
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
                  Prerequisites
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-secondary">
                  {course.prerequisites}
                </p>
              </div>
            )}

            {/* Published Curriculum Preview */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="mb-4 font-serif text-[1.55rem] font-semibold text-espresso">
                Course Curriculum
              </h2>
              <div className="space-y-4">
                {course.modules.map((mod) => (
                  <div key={mod.id} className="rounded-xl border border-border bg-background p-4">
                    <h3 className="font-semibold text-espresso">{mod.title}</h3>
                    {mod.description && (
                      <p className="mt-1 text-xs text-secondary">{mod.description}</p>
                    )}
                    <ul className="mt-3 divide-y divide-border/70">
                      {mod.lessons.map((l) => (
                        <li key={l.id} className="flex items-center justify-between py-2 text-xs">
                          <span className="inline-flex items-center gap-2 text-espresso">
                            <Lock className="h-3 w-3 text-secondary" />
                            {l.title}
                          </span>
                          <span className="text-secondary">{l.lessonType} &middot; {l.durationMinutes}m</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {course.lessons.length > 0 && (
                  <ul className="divide-y divide-border/70 rounded-xl border border-border bg-background px-4 py-2">
                    {course.lessons.map((l) => (
                      <li key={l.id} className="flex items-center justify-between py-2.5 text-xs">
                        <span className="inline-flex items-center gap-2 text-espresso">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          {l.title}
                        </span>
                        <span className="text-secondary">{l.lessonType} &middot; {l.durationMinutes}m</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6 shadow-sm">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Enrolment
              </p>
              <p className="mt-2 font-serif text-[2.2rem] font-semibold text-espresso">
                {course.isFree || course.priceCents === 0
                  ? "Free"
                  : formatCurrency(course.priceCents, course.currency)}
              </p>

              <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs">
                <div className="flex justify-between">
                  <dt className="text-secondary">Format</dt>
                  <dd className="font-medium text-espresso">{course.format}</dd>
                </div>
                {course.durationLabel && (
                  <div className="flex justify-between">
                    <dt className="inline-flex items-center gap-1 text-secondary"><Clock className="h-3 w-3" /> Duration</dt>
                    <dd className="font-medium text-espresso">{course.durationLabel}</dd>
                  </div>
                )}
                {course.enrollmentLimit && (
                  <div className="flex justify-between">
                    <dt className="text-secondary">Availability</dt>
                    <dd className="font-medium text-espresso">
                      {Math.max(0, course.enrollmentLimit - course._count.enrollments)} seats left
                    </dd>
                  </div>
                )}
              </dl>

              {isFull ? (
                <p className="mt-6 rounded-lg border border-border bg-background py-3 text-center text-xs font-semibold text-secondary">
                  Enrolment Limit Reached
                </p>
              ) : (
                <Link
                  href={ctaHref}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-surface hover:bg-espresso"
                >
                  {course.isFree || course.priceCents === 0
                    ? "Enroll in Student Portal"
                    : "Proceed to Checkout"}
                </Link>
              )}

              {course.instructor && (
                <div className="mt-6 border-t border-border pt-5">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                    <User className="h-3 w-3" /> Instructor
                  </p>
                  <p className="font-semibold text-espresso">{course.instructor.name}</p>
                  {course.instructor.profile?.qualification && (
                    <p className="text-xs text-secondary">{course.instructor.profile.qualification}</p>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function CourseDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PageFrame>
      <Suspense fallback={<div className="p-16 text-center text-sm text-secondary">Loading course details...</div>}>
        <CourseDetailContent paramsPromise={props.params} />
      </Suspense>
    </PageFrame>
  );
}
