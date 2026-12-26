"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Megaphone } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

type InstructorCourseDTO = {
  id: string;
  code: string;
  title: string;
  enrollmentsCount: number;
  lessonsCount: number;
  pendingGrades: Array<{
    attemptId: string;
    assessmentTitle: string;
    studentName: string;
    answers: Record<string, unknown>;
    objectiveScore: number;
  }>;
  submissions: Array<{
    id: string;
    assignmentTitle: string;
    studentName: string;
    status: string;
  }>;
};

export function InstructorDashboardClient({
  courses,
}: {
  courses: InstructorCourseDTO[];
}) {
  const router = useRouter();
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [grades, setGrades] = useState<Record<string, string>>({});
  const [fb, setFb] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const active = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  if (!active) return null;

  const postAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("ann");
    setMsg(null);
    const res = await fetch("/api/lms/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: active.id, title: annTitle, body: annBody }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Posted." : body.error ?? "Failed.");
    if (res.ok) {
      setAnnTitle("");
      setAnnBody("");
      router.refresh();
    }
    setBusy(null);
  };

  const gradeAttempt = async (attemptId: string) => {
    setBusy(`grade-${attemptId}`);
    setMsg(null);
    const res = await fetch(`/api/lms/assessments/${attemptId}/grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        manualScore: Number(grades[attemptId] ?? 0),
        instructorFeedback: fb[attemptId] ?? "",
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Graded." : body.error ?? "Failed.");
    if (res.ok) router.refresh();
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {courses.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCourseId(c.id)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              c.id === active.id
                ? "border-primary bg-primary text-surface"
                : "border-border bg-surface text-secondary hover:text-espresso"
            }`}
          >
            {c.code}: {c.title}
          </button>
        ))}
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Enrolments</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-espresso">{active.enrollmentsCount}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Lessons</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-espresso">{active.lessonsCount}</p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">Pending Grading</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-primary">{active.pendingGrades.length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Manual Grading Queue */}
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Pending Assessment Grading
          </h2>
          {active.pendingGrades.length === 0 ? (
            <p className="mt-3 text-sm text-secondary">No manual assessments awaiting grading.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {active.pendingGrades.map((g) => (
                <div key={g.attemptId} className="rounded-xl border border-border bg-background p-4 text-xs">
                  <p className="font-semibold text-espresso">{g.studentName} — {g.assessmentTitle}</p>
                  <p className="mt-1 text-secondary">Objective auto-score: {g.objectiveScore}%</p>
                  <pre className="mt-2 overflow-x-auto rounded bg-surface p-2 text-[0.7rem] text-espresso">
                    {JSON.stringify(g.answers, null, 2)}
                  </pre>
                  <div className="mt-3 flex flex-col gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Final score (0–100)"
                      value={grades[g.attemptId] ?? ""}
                      onChange={(e) => setGrades((prev) => ({ ...prev, [g.attemptId]: e.target.value }))}
                      className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs"
                    />
                    <input
                      placeholder="Feedback for student..."
                      value={fb[g.attemptId] ?? ""}
                      onChange={(e) => setFb((prev) => ({ ...prev, [g.attemptId]: e.target.value }))}
                      className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy === `grade-${g.attemptId}`}
                      onClick={() => gradeAttempt(g.attemptId)}
                      className="rounded-lg bg-primary px-4 py-1.5 font-semibold text-surface hover:bg-espresso"
                    >
                      Save Grade
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Course Announcement */}
        <form onSubmit={postAnnouncement} className="space-y-3 rounded-2xl border border-border bg-surface p-6">
          <h2 className="flex items-center gap-2 font-serif text-[1.45rem] font-semibold text-espresso">
            <Megaphone className="h-4 w-4 text-primary" />
            Publish Course Announcement
          </h2>
          <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <textarea required rows={4} value={annBody} onChange={(e) => setAnnBody(e.target.value)} placeholder="Write updates for enrolled students..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <button type="submit" disabled={busy === "ann"} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
            {busy === "ann" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Notify Enrolled Students</span>
          </button>

          {active.submissions.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Recent Assignments</p>
              <ul className="space-y-2 text-xs">
                {active.submissions.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 rounded bg-background px-3 py-2">
                    <span className="text-espresso">{s.studentName} — {s.assignmentTitle}</span>
                    <StatusBadge status={s.status} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
