"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Plus, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type InternshipOption = {
  id: string;
  title: string;
  students: Array<{ id: string; name: string }>;
};

type TaskRow = {
  id: string;
  title: string;
  description: string;
  deliverableSpec: string | null;
  resourceUrl: string | null;
  resourceFileId: string | null;
  internshipTitle: string;
  studentName: string | null;
  startDate: string | null;
  dueDate: string | null;
  status: string;
};

export function MentorTasksClient({
  internships,
  tasks,
}: {
  internships: InternshipOption[];
  tasks: TaskRow[];
}) {
  const router = useRouter();
  const [internshipId, setInternshipId] = useState(internships[0]?.id ?? "");
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deliverableSpec, setDeliverableSpec] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [resourceFileId, setResourceFileId] = useState("");
  const [resourceName, setResourceName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const selectedInternship = internships.find((i) => i.id === internshipId);
  const visibleTasks =
    statusFilter === "ALL" ? tasks : tasks.filter((t) => t.status === statusFilter);

  const uploadResource = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("purpose", "resource");
    try {
      const res = await fetch("/api/mentor/upload", { method: "POST", body: fd });
      const body = (await res.json()) as {
        file?: { id: string; originalName: string };
        error?: string;
      };
      if (res.ok && body.file) {
        setResourceFileId(body.file.id);
        setResourceName(body.file.originalName);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await fetch("/api/mentor/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId,
        studentId,
        title,
        description,
        deliverableSpec,
        resourceUrl,
        resourceFileId,
        startDate,
        dueDate,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Task created." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setTitle("");
      setDescription("");
      setDeliverableSpec("");
      setResourceUrl("");
      setResourceFileId("");
      setResourceName("");
      setStartDate("");
      setDueDate("");
      router.refresh();
    }
    setBusy(false);
  };

  const updateStatus = async (taskId: string, status: string) => {
    await fetch(`/api/mentor/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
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

      <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <h2 className="flex items-center gap-2 font-serif text-[1.5rem] font-semibold text-espresso">
          <Plus className="h-4 w-4 text-primary" />
          Create Task
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <select value={internshipId} onChange={(e) => { setInternshipId(e.target.value); setStudentId(""); }} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
            {internships.map((i) => (
              <option key={i.id} value={i.id}>{i.title}</option>
            ))}
          </select>
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
            <option value="">Assign to all my students in this cohort</option>
            {(selectedInternship?.students ?? []).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso sm:col-span-2" />
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Instructions and objectives..." className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso sm:col-span-2" />
          <input value={deliverableSpec} onChange={(e) => setDeliverableSpec(e.target.value)} placeholder="Expected deliverable (e.g., PDF report + repo link)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <input type="url" value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} placeholder="Learning resource URL (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <div>
            <label className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-secondary">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
          </div>
          <div>
            <label className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-secondary">Deadline</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-espresso hover:bg-soft-beige">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 text-primary" />}
            <span>{uploading ? "Uploading..." : resourceName || "Attach Resource (PDF/DOCX/TXT)"}</span>
            <input type="file" accept=".pdf,.docx,.txt" onChange={uploadResource} className="sr-only" />
          </label>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Create Task</span>
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">Tasks</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso">
          <option value="ALL">All Statuses</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="REVISION_REQUESTED">Revision Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="space-y-4">
        {visibleTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No tasks match the selected filter.
          </div>
        ) : (
          visibleTasks.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {t.internshipTitle} &middot; {t.studentName ? `Assigned to ${t.studentName}` : "All assigned students"}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.45rem] font-semibold text-espresso">{t.title}</h3>
                  <p className="mt-1 text-xs text-secondary">
                    Start: {formatDate(t.startDate)} &middot; Due: {formatDate(t.dueDate)}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-3 text-sm text-secondary">{t.description}</p>
              {t.deliverableSpec && (
                <p className="mt-2 text-xs text-espresso"><span className="font-semibold text-secondary">Deliverable:</span> {t.deliverableSpec}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                {t.resourceUrl && (
                  <a href={t.resourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    External Resource
                  </a>
                )}
                {t.resourceFileId && (
                  <a href={`/api/student/files/${t.resourceFileId}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    Attached Resource
                  </a>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <button type="button" onClick={() => updateStatus(t.id, "CLOSED")} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige">
                  Close Task
                </button>
                <button type="button" onClick={() => updateStatus(t.id, "CANCELLED")} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]">
                  Cancel Task
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
