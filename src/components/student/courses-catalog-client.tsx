"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, BookOpen, CheckCircle2, Loader2 } from "lucide-react";

type CourseCatalogDTO = {
  id: string;
  code: string;
  title: string;
  category: string;
  level: string;
  format: string;
  summary: string;
  lessonCount: number;
  enrolled: boolean;
};

export function CoursesCatalogClient({ courses }: { courses: CourseCatalogDTO[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleEnroll = async (courseId: string) => {
    setBusyId(courseId);
    setFeedback(null);
    try {
      const res = await fetch("/api/student/courses/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Enrolment failed." });
      } else {
        setFeedback({
          type: "success",
          text: body.message ?? "Enrolled successfully.",
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while enrolling." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <article
            key={course.id}
            className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-primary">
                {course.code}
              </span>
              <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-secondary">
                {course.category}
              </span>
            </div>

            <h2 className="mt-4 font-serif text-[1.45rem] font-semibold leading-snug text-espresso">
              {course.title}
            </h2>
            <p className="mt-2.5 flex-1 text-[0.88rem] leading-relaxed text-secondary">
              {course.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-secondary">
              <span>{course.level}</span>
              <span>&middot;</span>
              <span>{course.format}</span>
              <span>&middot;</span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                {course.lessonCount} lessons
              </span>
            </div>

            <div className="mt-5 border-t border-border/80 pt-4">
              {course.enrolled ? (
                <Link
                  href="/student/learning"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-primary/30 bg-soft-beige px-4 py-2.5 text-xs font-semibold text-espresso hover:bg-champagne/70"
                >
                  Open in My Learning
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleEnroll(course.id)}
                  disabled={busyId === course.id}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                >
                  {busyId === course.id && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Enroll Now</span>
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
