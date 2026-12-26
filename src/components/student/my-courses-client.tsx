"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/student-helpers";

type CourseRowDTO = {
  id: string;
  slug: string;
  code: string;
  title: string;
  category: string;
  level: string;
  summary: string;
  isFree: boolean;
  priceCents: number;
  currency: string;
  enrolled: boolean;
  progressPercent: number;
  completed: boolean;
};

export function MyCoursesClient({ courses }: { courses: CourseRowDTO[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const enrolled = courses.filter((c) => c.enrolled);
  const available = courses.filter((c) => !c.enrolled);

  const enrollFree = async (courseId: string) => {
    setBusyId(courseId);
    setMsg(null);
    const res = await fetch("/api/student/courses/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Enrolled." : body.error ?? "Failed.");
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">
          Enrolled Courses ({enrolled.length})
        </h2>
        {enrolled.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-secondary">
            You have not enrolled in any courses yet. Browse available tracks below.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {enrolled.map((c) => (
              <article key={c.id} className="flex flex-col rounded-2xl border border-border bg-surface p-6">
                <p className="font-mono text-xs font-semibold text-primary">{c.code}</p>
                <h3 className="mt-2 font-serif text-[1.4rem] font-semibold text-espresso">{c.title}</h3>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-secondary">{c.completed ? "Completed" : "Progress"}</span>
                    <span className="font-semibold text-primary">{c.progressPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-soft-beige">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${c.progressPercent}%` }} />
                  </div>
                </div>
                <Link
                  href={`/student/learning/${c.id}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  <span>{c.completed ? "Review Course" : "Resume Learning"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">
          Available Courses ({available.length})
        </h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {available.map((c) => (
            <article key={c.id} className="flex flex-col rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-primary">{c.code}</span>
                <span className="rounded-full border border-border bg-champagne/65 px-2.5 py-0.5 font-semibold text-espresso">
                  {c.isFree || c.priceCents === 0
                    ? "Free"
                    : formatCurrency(c.priceCents, c.currency)}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-[1.4rem] font-semibold text-espresso">{c.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-secondary">{c.summary}</p>
              <div className="mt-5 flex gap-2">
                <Link
                  href={`/courses/${c.slug}`}
                  className="flex-1 rounded-lg border border-border bg-background py-2 text-center text-xs font-medium text-espresso hover:bg-soft-beige"
                >
                  Details
                </Link>
                {c.isFree || c.priceCents === 0 ? (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => enrollFree(c.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary py-2 text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    {busyId === c.id && <Loader2 className="h-3 w-3 animate-spin" />}
                    <span>Enrol Free</span>
                  </button>
                ) : (
                  <Link
                    href={`/checkout?courseId=${encodeURIComponent(c.id)}`}
                    className="flex-1 rounded-lg bg-primary py-2 text-center text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    Buy Course
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
