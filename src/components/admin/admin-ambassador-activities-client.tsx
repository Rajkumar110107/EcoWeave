"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type TaskDTO = {
  id: string;
  title: string;
  instructions: string;
  ambassadorName: string | null;
  dueDate: string | null;
  status: string;
  submissionNote: string | null;
  evidenceFileId: string | null;
  adminFeedback: string | null;
};

type AmbassadorOption = { id: string; name: string; email: string };
type CampaignOption = { id: string; title: string };

export function AdminAmbassadorActivitiesClient({
  tasks,
  ambassadors,
  campaigns,
}: {
  tasks: TaskDTO[];
  ambassadors: AmbassadorOption[];
  campaigns: CampaignOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [deliverableSpec, setDeliverableSpec] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [ambassadorId, setAmbassadorId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const createTask = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/ambassador-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, instructions, deliverableSpec, campaignId, ambassadorId, dueDate }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Created.");
      if (res.ok) {
        setTitle("");
        setInstructions("");
        setDeliverableSpec("");
        setDueDate("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const reviewTask = async (id: string, status: "APPROVED" | "REVISION_REQUESTED" | "CLOSED") => {
    const res = await fetch(`/api/admin/ambassador-tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminFeedback: feedbackMap[id] ?? "" }),
    });
    if (res.ok) router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={createTask} className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Assign New Activity / Task</h2>
        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3 py-2 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>{msg}</span>
          </div>
        )}
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <textarea required rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Instructions & expectations" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <input value={deliverableSpec} onChange={(e) => setDeliverableSpec(e.target.value)} placeholder="Deliverable specification (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
          <option value="">Link to Campaign (optional)</option>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <div className="grid gap-3 sm:grid-cols-2">
          <select value={ambassadorId} onChange={(e) => setAmbassadorId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <option value="">All Ambassadors</option>
            {ambassadors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
        </div>
        <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Create Task
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Ambassador Tasks ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No ambassador tasks created yet.
          </div>
        ) : (
          tasks.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-[1.25rem] font-semibold text-espresso">{t.title}</h3>
                  <p className="text-xs text-secondary">
                    Assignee: {t.ambassadorName ?? "All Ambassadors"} {t.dueDate ? `· Due ${formatDate(t.dueDate)}` : ""}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-2 text-xs text-secondary">{t.instructions}</p>
              {t.submissionNote && (
                <p className="mt-2 rounded-lg border border-border bg-background p-2.5 text-xs text-espresso">
                  <span className="font-semibold">Submission:</span> {t.submissionNote}
                </p>
              )}
              {t.evidenceFileId && (
                <a href={`/api/student/files/${t.evidenceFileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  <FileText className="h-3.5 w-3.5" /> View Evidence
                </a>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  value={feedbackMap[t.id] ?? t.adminFeedback ?? ""}
                  onChange={(e) => setFeedbackMap((p) => ({ ...p, [t.id]: e.target.value }))}
                  placeholder="Feedback note..."
                  className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                />
                <button type="button" onClick={() => reviewTask(t.id, "APPROVED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Approve</button>
                <button type="button" onClick={() => reviewTask(t.id, "REVISION_REQUESTED")} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1.5 text-xs font-semibold text-[#6B271D]">Revision</button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
