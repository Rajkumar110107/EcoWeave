"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search, User } from "lucide-react";
import { formatCurrency } from "@/lib/student-helpers";

export type PublicCourseCardDTO = {
  id: string;
  slug: string;
  code: string;
  title: string;
  category: string;
  subject: string | null;
  thumbnailUrl: string | null;
  level: string;
  format: string;
  durationLabel: string | null;
  summary: string;
  instructorName: string | null;
  isFree: boolean;
  priceCents: number;
  currency: string;
  lessonsCount: number;
  enrollmentsCount: number;
  enrollmentLimit: number | null;
  createdAt: string;
};

export function LmsCoursesCatalogue({ courses }: { courses: PublicCourseCardDTO[] }) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "title">("newest");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category)))],
    [courses]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (categoryFilter !== "All" && c.category !== categoryFilter) return false;
      if (levelFilter !== "All" && c.level !== levelFilter) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.summary.toLowerCase().includes(q) &&
        !(c.subject ?? "").toLowerCase().includes(q) &&
        !c.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.priceCents - b.priceCents);
    }
    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [courses, query, categoryFilter, levelFilter, sortBy]);

  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses by title, subject, or category..."
              className="w-full rounded-lg border border-border bg-surface py-2.5 pr-4 pl-10 text-sm text-espresso"
            />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-xs text-espresso">
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat === "All" ? "All Categories" : cat}</option>
              ))}
            </select>
            <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-xs text-espresso">
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="All Levels">Open / All Levels</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "newest" | "price-asc" | "title")} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-xs text-espresso">
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Sort: Price (Low to High)</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background p-12 text-center text-sm text-secondary">
            No published courses match your filters.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const isFull =
                course.enrollmentLimit !== null &&
                course.enrollmentsCount >= course.enrollmentLimit;
              return (
                <article
                  key={course.id}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-1 hover:border-secondary/60 hover:bg-surface hover:shadow-[0_18px_42px_-26px_rgba(31,25,18,0.2)]"
                >
                  {course.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-44 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 items-end justify-between border-b border-border bg-soft-beige/70 px-6 pb-4">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {course.code}
                      </span>
                      <span className="rounded-full border border-border bg-surface px-3 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                        {course.category}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-secondary">{course.level}</span>
                      <span className="rounded-full border border-primary/20 bg-champagne/65 px-2.5 py-0.5 text-[0.7rem] font-semibold text-espresso">
                        {course.isFree || course.priceCents === 0
                          ? "Free"
                          : formatCurrency(course.priceCents, course.currency)}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-[1.48rem] font-semibold leading-snug text-espresso">
                      {course.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-[0.9rem] leading-relaxed text-secondary">
                      {course.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-secondary">
                      {course.instructorName && (
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-primary" />
                          {course.instructorName}
                        </span>
                      )}
                      {course.durationLabel && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          {course.durationLabel}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-primary" />
                        {course.lessonsCount} lessons
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-border/80 pt-4">
                      <span className="text-[0.72rem] text-secondary">
                        {isFull ? "Enrolment Full" : "Open for Enrolment"}
                      </span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-espresso"
                      >
                        <span>View Course</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
