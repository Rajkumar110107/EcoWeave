"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Download, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type SubmissionDTO = {
  id: string;
  taskTitle: string;
  internshipTitle: string;
  studentName: string;
  studentEmail: string;
  version: number;
  notes: string | null;
  deliverableUrl: string | null;
  fileId: string | null;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
  feedbackHistory: Array<{
    id: string;
    content: string;
    createdAt: string;
  }>;
};

export function MentorSubmissionsClient({
  submissions,
}: {
  submissions: SubmissionDTO[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "PENDING_REVIEW" | "APPROVED" | "REVISION_REQUESTED">("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const visible =
    filter === "ALL" ? submissions : submissions.filter((s) => s.status === filter);

  const review = async (id: string, status: "APPROVED" | "REVISION_REQUESTED") => {
    const content = (notes[id] ?? "").trim();
    if (content.length < 5) {
      setFeedback({ type: "error", text: "Please enter at least 5 characters of feedback." });
      return;
    }
    setBusyId(id);
    setFeedback(null);
    const res = await fetch(`/api/mentor/submissions/${id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, content }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Review saved." }
        : { type: "error", text: body.error ?? "Review failed." }
    );
    if (res.ok) {
      setNotes((prev) => ({ ...prev, [id]: "" }));
      router.refresh();
    }
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["ALL", "PENDING_REVIEW", "APPROVED", "REVISION_REQUESTED"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filter === tab
                ? "border-primary bg-primary text-surface"
                : "border-border bg-surface text-secondary hover:text-espresso"
            }`}
          >
            {tab.replace("_", " ")}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {feedback.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="space-y-4">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No submissions in this queue.
          </div>
        ) : (
          visible.map((s) => (
            <article key={s.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {s.internshipTitle} &middot; Version {s.version}
                  </p>
                  <h2 className="mt-1 font-serif text-[1.45rem] font-semibold text-espresso">
                    {s.taskTitle}
                  </h2>
                  <p className="text-xs text-secondary">
                    {s.studentName} ({s.studentEmail}) &middot; Submitted {formatDate(s.submittedAt)}
                    {s.reviewedAt ? ` · Reviewed ${formatDate(s.reviewedAt)}` : ""}
                  </p>
                </div>
                <StatusBadge status={s.status} />
              </div>

              {s.notes && (
                <p className="mt-3 rounded-lg bg-background p-3.5 text-sm text-espresso">
                  {s.notes}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                {s.deliverableUrl && (
                  <a href={s.deliverableUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    Open External Deliverable Link
                  </a>
                )}
                {s.fileId && (
                  <a href={`/api/student/files/${s.fileId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                    <Download className="h-3.5 w-3.5" />
                    <span>Open Uploaded File</span>
                  </a>
                )}
              </div>

              {s.feedbackHistory.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">Review History</p>
                  {s.feedbackHistory.map((fb) => (
                    <div key={fb.id} className="rounded-lg border border-primary/20 bg-navbar px-3.5 py-2.5 text-xs text-espresso">
                      <p>{fb.content}</p>
                      <span className="mt-1 block text-[0.66rem] text-secondary">{formatDate(fb.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
                <input
                  value={notes[s.id] ?? ""}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [s.id]: e.target.value }))}
                  placeholder="Write detailed feedback for this student..."
                  className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2 text-xs text-espresso"
                />
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => review(s.id, "APPROVED")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                >
                  {busyId === s.id && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Approve</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => review(s.id, "REVISION_REQUESTED")}
                  className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                >
                  Request Revision
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
