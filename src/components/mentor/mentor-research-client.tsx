"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type MentorProjectDTO = {
  id: string;
  title: string;
  domain: string;
  status: string;
  participants: Array<{ id: string; name: string; email: string }>;
  milestones: Array<{ id: string; title: string; dueDate: string | null; status: string }>;
  submissions: Array<{
    id: string;
    studentName: string;
    title: string;
    summary: string;
    version: number;
    status: string;
    mentorFeedback: string | null;
    fileId: string | null;
    createdAt: string;
  }>;
};

export function MentorResearchClient({ projects }: { projects: MentorProjectDTO[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskStudent, setTaskStudent] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDue, setMilestoneDue] = useState("");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [evalStudent, setEvalStudent] = useState("");
  const [evalScore, setEvalScore] = useState("");
  const [evalSummary, setEvalSummary] = useState("");
  const [evalRec, setEvalRec] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const project = projects.find((p) => p.id === selectedId);
  if (!project) return null;

  const post = async (url: string, payload: unknown, onSuccess?: () => void) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Done.");
      if (res.ok) {
        onSuccess?.();
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const reviewSub = async (id: string, status: "APPROVED" | "REVISION_REQUESTED") => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/mentor/research/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          mentorFeedback: feedbackMap[id] ?? "",
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Saved.");
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {projects.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              p.id === project.id
                ? "bg-primary text-surface"
                : "border border-border bg-surface text-espresso hover:bg-soft-beige"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            post("/api/mentor/research/tasks", {
              researchId: project.id,
              studentId: taskStudent,
              title: taskTitle,
              description: taskDesc,
              dueDate: taskDue,
            }, () => {
              setTaskTitle("");
              setTaskDesc("");
              setTaskDue("");
            });
          }}
          className="space-y-3 rounded-2xl border border-border bg-surface p-6"
        >
          <h3 className="font-serif text-[1.35rem] font-semibold text-espresso">Assign Research Task</h3>
          <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <textarea required rows={2} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Instructions & expected deliverable" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={taskStudent} onChange={(e) => setTaskStudent(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
              <option value="">All Participants</option>
              {project.participants.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          </div>
          <button disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Assign Task
          </button>
        </form>

        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            post("/api/mentor/research/milestones", {
              researchId: project.id,
              title: milestoneTitle,
              dueDate: milestoneDue,
            }, () => {
              setMilestoneTitle("");
              setMilestoneDue("");
            });
          }}
          className="space-y-3 rounded-2xl border border-border bg-surface p-6"
        >
          <h3 className="font-serif text-[1.35rem] font-semibold text-espresso">Add Project Milestone</h3>
          <input required value={milestoneTitle} onChange={(e) => setMilestoneTitle(e.target.value)} placeholder="Milestone Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <input type="date" value={milestoneDue} onChange={(e) => setMilestoneDue(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
            Add Milestone
          </button>
          {project.milestones.length > 0 && (
            <ul className="space-y-1.5 pt-2">
              {project.milestones.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-1.5 text-xs">
                  <span>{m.title}</span>
                  <span className="text-secondary">{m.dueDate ? formatDate(m.dueDate) : "No date"}</span>
                </li>
              ))}
            </ul>
          )}
        </form>
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-6">
        <h3 className="font-serif text-[1.35rem] font-semibold text-espresso">
          Progress Report Submissions ({project.submissions.length})
        </h3>
        {project.submissions.length === 0 ? (
          <p className="text-xs text-secondary">No student progress reports submitted yet.</p>
        ) : (
          project.submissions.map((s) => (
            <article key={s.id} className="rounded-xl border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-espresso">{s.title} (v{s.version}) — {s.studentName}</p>
                  <p className="text-[0.68rem] text-secondary">{formatDate(s.createdAt)}</p>
                </div>
                <StatusBadge status={s.status} />
              </div>
              <p className="mt-2 text-xs text-secondary">{s.summary}</p>
              {s.fileId && (
                <a href={`/api/student/files/${s.fileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  <FileText className="h-3.5 w-3.5" /> Open Submitted Document
                </a>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  value={feedbackMap[s.id] ?? s.mentorFeedback ?? ""}
                  onChange={(e) => setFeedbackMap((p) => ({ ...p, [s.id]: e.target.value }))}
                  placeholder="Write constructive feedback..."
                  className="min-w-[220px] flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs"
                />
                <button type="button" disabled={busy} onClick={() => reviewSub(s.id, "APPROVED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Approve</button>
                <button type="button" disabled={busy} onClick={() => reviewSub(s.id, "REVISION_REQUESTED")} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1.5 text-xs font-semibold text-[#6B271D]">Request Revision</button>
              </div>
            </article>
          ))
        )}
      </section>

      {project.participants.length > 0 && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            post("/api/mentor/research/evaluations", {
              researchId: project.id,
              studentId: evalStudent,
              score: evalScore ? Number(evalScore) : null,
              summary: evalSummary,
              recommendedForCompletion: evalRec,
            }, () => {
              setEvalSummary("");
              setEvalScore("");
            });
          }}
          className="space-y-3 rounded-2xl border border-border bg-surface p-6"
        >
          <h3 className="font-serif text-[1.35rem] font-semibold text-espresso">Submit Final Research Evaluation</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <select required value={evalStudent} onChange={(e) => setEvalStudent(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
              <option value="">Select Participant</option>
              {project.participants.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
            </select>
            <input type="number" min={0} max={100} value={evalScore} onChange={(e) => setEvalScore(e.target.value)} placeholder="Optional score (0–100)" className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          </div>
          <textarea required rows={3} value={evalSummary} onChange={(e) => setEvalSummary(e.target.value)} placeholder="Qualitative evaluation summary..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <label className="flex items-center gap-2 text-xs text-espresso">
            <input type="checkbox" checked={evalRec} onChange={(e) => setEvalRec(e.target.checked)} />
            Recommend for completion recognition
          </label>
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
            Save Final Evaluation
          </button>
        </form>
      )}
    </div>
  );
}
