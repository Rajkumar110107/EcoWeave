"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Megaphone,
} from "lucide-react";

type PlayerLesson = {
  id: string;
  title: string;
  lessonType: string;
  durationMinutes: number;
  content: string;
  videoUrl: string | null;
  resourceUrl: string | null;
  completed: boolean;
};

export function CoursePlayerClient({
  courseTitle,
  courseCode,
  lessons,
  resources,
  announcements,
}: {
  courseTitle: string;
  courseCode: string;
  lessons: PlayerLesson[];
  resources: Array<{ id: string; title: string; fileUrl: string }>;
  announcements: Array<{ id: string; title: string; body: string }>;
}) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const current = lessons[activeIndex];
  const completedCount = lessons.filter((l) => l.completed).length;
  const pct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const toggleComplete = async (lessonId: string, nextVal: boolean) => {
    setBusy(true);
    try {
      await fetch("/api/student/courses/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, isCompleted: nextVal }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
        <div>
          <p className="font-mono text-xs font-semibold text-primary">{courseCode}</p>
          <h1 className="font-serif text-[1.8rem] font-semibold text-espresso">{courseTitle}</h1>
        </div>
        <div className="w-full sm:w-64">
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-secondary">{completedCount}/{lessons.length} lessons</span>
            <span className="font-semibold text-primary">{pct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-soft-beige">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Curriculum sidebar */}
        <aside className="rounded-2xl border border-border bg-surface p-4 lg:col-span-4">
          <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            Course Lessons
          </p>
          <ul className="space-y-1.5">
            {lessons.map((l, idx) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                    idx === activeIndex
                      ? "bg-primary text-surface"
                      : "text-espresso hover:bg-soft-beige"
                  }`}
                >
                  <span className="truncate font-medium">
                    {idx + 1}. {l.title}
                  </span>
                  {l.completed && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        idx === activeIndex ? "text-champagne" : "text-primary"
                      }`}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>

          {resources.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
                Resources
              </p>
              <ul className="space-y-1.5">
                {resources.map((r) => (
                  <li key={r.id}>
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs text-primary hover:bg-background"
                    >
                      <span className="truncate">{r.title}</span>
                      <Download className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Lesson Viewer */}
        <div className="space-y-5 lg:col-span-8">
          {current ? (
            <article className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                    Lesson {activeIndex + 1} &middot; {current.lessonType} &middot; {current.durationMinutes} min
                  </p>
                  <h2 className="mt-1 font-serif text-[1.75rem] font-semibold text-espresso">
                    {current.title}
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => toggleComplete(current.id, !current.completed)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    current.completed
                      ? "border border-primary/30 bg-champagne/75 text-espresso"
                      : "bg-primary text-surface hover:bg-espresso"
                  }`}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>{current.completed ? "Completed" : "Mark Complete"}</span>
                </button>
              </div>

              {current.videoUrl && (
                <div className="mt-5">
                  <a
                    href={current.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-soft-beige px-4 py-3 text-xs font-semibold text-espresso hover:bg-champagne/70"
                  >
                    <ExternalLink className="h-4 w-4 text-primary" />
                    <span>Open Video Lesson</span>
                  </a>
                </div>
              )}

              <div className="mt-5 whitespace-pre-line text-sm leading-[1.85] text-espresso/90">
                {current.content}
              </div>

              {current.resourceUrl && (
                <a
                  href={current.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Open Attached Material</span>
                </a>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>
                {activeIndex < lessons.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => Math.min(lessons.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <Link
                    href="/student/assessments"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    <span>Go to Assessments</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
              No published lessons in this course yet.
            </div>
          )}

          {announcements.length > 0 && (
            <section className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="mb-3 flex items-center gap-2 font-serif text-[1.35rem] font-semibold text-espresso">
                <Megaphone className="h-4 w-4 text-primary" />
                Course Announcements
              </h3>
              <ul className="space-y-3 text-xs">
                {announcements.map((a) => (
                  <li key={a.id} className="rounded-lg bg-background p-3.5">
                    <p className="font-semibold text-espresso">{a.title}</p>
                    <p className="mt-1 text-secondary">{a.body}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
