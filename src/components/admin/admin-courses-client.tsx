"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Layers,
  Loader2,
  Plus,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatCurrency } from "@/lib/student-helpers";

export type AdminCourseDTO = {
  id: string;
  code: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  format: string;
  durationLabel: string;
  summary: string;
  description: string;
  outcomes: string;
  prerequisites: string;
  tags: string;
  isFree: boolean;
  priceCents: number;
  currency: string;
  enrollmentLimit: number | null;
  instructorId: string | null;
  instructorName: string | null;
  status: string;
  enrollmentsCount: number;
  completedCount: number;
  modules: Array<{ id: string; title: string; isDraft: boolean }>;
  lessons: Array<{
    id: string;
    title: string;
    lessonType: string;
    moduleId: string | null;
    orderIndex: number;
    isDraft: boolean;
  }>;
};

export function AdminCoursesClient({
  courses,
  instructors,
}: {
  courses: AdminCourseDTO[];
  instructors: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Course creation state
  const [showCreate, setShowCreate] = useState(false);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Foundations");
  const [level, setLevel] = useState<"Beginner" | "Intermediate" | "Advanced" | "All Levels">("Beginner");
  const [format, setFormat] = useState("Self-Paced");
  const [durationLabel, setDurationLabel] = useState("6 Weeks");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [prerequisites, setPrerequisites] = useState("");
  const [tags, setTags] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [priceAmount, setPriceAmount] = useState("");
  const [enrollmentLimit, setEnrollmentLimit] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("DRAFT");

  // Curriculum builder state
  const [builderCourseId, setBuilderCourseId] = useState<string | null>(null);
  const [modTitle, setModTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState<"TEXT" | "VIDEO" | "PDF" | "EXTERNAL_LINK">("TEXT");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonModuleId, setLessonModuleId] = useState("");
  const [lessonDraft, setLessonDraft] = useState(false);

  const createCourse = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("create");
    setMsg(null);
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        title,
        category,
        level,
        format,
        durationLabel,
        summary,
        description,
        outcomes,
        prerequisites,
        tags,
        isFree,
        priceAmount: isFree ? 0 : Number(priceAmount),
        currency: "INR",
        enrollmentLimit: enrollmentLimit ? Number(enrollmentLimit) : null,
        instructorId,
        status,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? { type: "success", text: body.message ?? "Created." } : { type: "error", text: body.error ?? "Failed." });
    if (res.ok) {
      setShowCreate(false);
      setCode("");
      setTitle("");
      setSummary("");
      setDescription("");
      router.refresh();
    }
    setBusy(null);
  };

  const setCourseStatus = async (id: string, nextStatus: string) => {
    const res = await fetch(`/api/admin/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) router.refresh();
  };

  const addModule = async (e: FormEvent, courseId: string) => {
    e.preventDefault();
    const res = await fetch("/api/lms/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, title: modTitle }),
    });
    if (res.ok) {
      setModTitle("");
      router.refresh();
    }
  };

  const addLesson = async (e: FormEvent, courseId: string) => {
    e.preventDefault();
    const res = await fetch("/api/lms/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        moduleId: lessonModuleId,
        title: lessonTitle,
        lessonType,
        content: lessonContent,
        videoUrl: lessonVideoUrl,
        isDraft: lessonDraft,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? { type: "success", text: body.message ?? "Lesson added." } : { type: "error", text: body.error ?? "Failed." });
    if (res.ok) {
      setLessonTitle("");
      setLessonContent("");
      setLessonVideoUrl("");
      router.refresh();
    }
  };

  const reorder = async (lessonId: string, direction: "UP" | "DOWN") => {
    await fetch("/api/lms/lessons/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, direction }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
        >
          <Plus className="h-4 w-4" />
          <span>{showCreate ? "Hide Course Form" : "Create Course"}</span>
        </button>
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            msg.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {msg.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
          <span>{msg.text}</span>
        </div>
      )}

      {showCreate && (
        <form onSubmit={createCourse} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">New Course</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (e.g., EW-401)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Course title" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso lg:col-span-2" />
            <input required value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All Levels</option>
            </select>
            <input value={format} onChange={(e) => setFormat(e.target.value)} placeholder="Format" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <input value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} placeholder="Duration (e.g., 6 Weeks)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <input type="number" min={1} value={enrollmentLimit} onChange={(e) => setEnrollmentLimit(e.target.value)} placeholder="Enrolment limit (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
              <option value="">Assign instructor (optional)</option>
              {instructors.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-background p-3.5 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
              <span>Free Course</span>
            </label>
            {!isFree && (
              <input required type="number" min={1} value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} placeholder="Price (INR)" className="w-40 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm" />
            )}
            <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED")} className="ml-auto rounded-lg border border-border bg-surface px-3 py-1.5 text-xs">
              <option value="DRAFT">Save as Draft</option>
              <option value="PUBLISHED">Publish Immediately</option>
            </select>
          </div>
          <input required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed course description..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <div className="grid gap-4 sm:grid-cols-2">
            <textarea rows={2} value={outcomes} onChange={(e) => setOutcomes(e.target.value)} placeholder="Learning outcomes (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
            <textarea rows={2} value={prerequisites} onChange={(e) => setPrerequisites(e.target.value)} placeholder="Prerequisites (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          </div>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma-separated)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <button type="submit" disabled={busy === "create"} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
            {busy === "create" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Save Course</span>
          </button>
        </form>
      )}

      <div className="space-y-4">
        {courses.map((c) => {
          const builderOpen = builderCourseId === c.id;
          return (
            <article key={c.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-primary">{c.code} &middot; {c.category}</p>
                  <h3 className="mt-1 font-serif text-[1.5rem] font-semibold text-espresso">{c.title}</h3>
                  <p className="text-xs text-secondary">
                    Instructor: {c.instructorName ?? "Unassigned"} &middot;{" "}
                    {c.isFree ? "Free" : formatCurrency(c.priceCents, c.currency)} &middot;{" "}
                    {c.enrollmentsCount} enrolled / {c.completedCount} completed
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBuilderCourseId(builderOpen ? null : c.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-soft-beige px-3.5 py-1.5 text-xs font-semibold text-espresso hover:bg-champagne/80"
                >
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  <span>{builderOpen ? "Close Curriculum Builder" : "Curriculum Builder"}</span>
                </button>
                {c.status !== "PUBLISHED" ? (
                  <button type="button" onClick={() => setCourseStatus(c.id, "PUBLISHED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso">
                    Publish
                  </button>
                ) : (
                  <button type="button" onClick={() => setCourseStatus(c.id, "UNPUBLISHED")} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-secondary hover:text-espresso">
                    Unpublish
                  </button>
                )}
                <button type="button" onClick={() => setCourseStatus(c.id, "ARCHIVED")} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-secondary hover:text-espresso">
                  Archive
                </button>
              </div>

              {builderOpen && (
                <div className="mt-5 grid gap-5 border-t border-border pt-5 lg:grid-cols-2">
                  <div className="space-y-4">
                    <form onSubmit={(e) => addModule(e, c.id)} className="flex gap-2">
                      <input required value={modTitle} onChange={(e) => setModTitle(e.target.value)} placeholder="New module title..." className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
                      <button type="submit" className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-surface">Add Module</button>
                    </form>

                    <form onSubmit={(e) => addLesson(e, c.id)} className="space-y-2.5 rounded-xl border border-border bg-background p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Add Lesson</p>
                      <input required value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} placeholder="Lesson title" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso" />
                      <div className="grid grid-cols-2 gap-2">
                        <select value={lessonType} onChange={(e) => setLessonType(e.target.value as typeof lessonType)} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-xs">
                          <option value="TEXT">Text Lesson</option>
                          <option value="VIDEO">Video Lesson</option>
                          <option value="PDF">PDF Resource</option>
                          <option value="EXTERNAL_LINK">External Link</option>
                        </select>
                        <select value={lessonModuleId} onChange={(e) => setLessonModuleId(e.target.value)} className="rounded-lg border border-border bg-surface px-2.5 py-2 text-xs">
                          <option value="">No module</option>
                          {c.modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                        </select>
                      </div>
                      {lessonType === "VIDEO" && (
                        <input type="url" value={lessonVideoUrl} onChange={(e) => setLessonVideoUrl(e.target.value)} placeholder="Video URL (https://...)" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
                      )}
                      <textarea required rows={3} value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} placeholder="Lesson body or overview..." className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs" />
                      <label className="flex items-center gap-2 text-xs text-secondary">
                        <input type="checkbox" checked={lessonDraft} onChange={(e) => setLessonDraft(e.target.checked)} className="accent-[#5E442F]" />
                        Save lesson as draft
                      </label>
                      <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Add Lesson</button>
                    </form>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
                      Lessons ({c.lessons.length}) — Reorder
                    </p>
                    <ul className="space-y-2">
                      {c.lessons.map((l) => (
                        <li key={l.id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-espresso">
                              {l.title} {l.isDraft && <span className="text-secondary">(Draft)</span>}
                            </p>
                            <p className="text-secondary">{l.lessonType}</p>
                          </div>
                          <div className="flex shrink-0 gap-1">
                            <button type="button" onClick={() => reorder(l.id, "UP")} aria-label="Move up" className="rounded border border-border bg-surface p-1"><ArrowUp className="h-3 w-3" /></button>
                            <button type="button" onClick={() => reorder(l.id, "DOWN")} aria-label="Move down" className="rounded border border-border bg-surface p-1"><ArrowDown className="h-3 w-3" /></button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
