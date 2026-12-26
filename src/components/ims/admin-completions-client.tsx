"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Award, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type CompletionDTO = {
  id: string;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  status: string;
  certificateRef: string | null;
  approvedAt: string | null;
  evaluation: {
    technicalScore: number;
    communicationScore: number;
    reliabilityScore: number;
    overallSummary: string;
    recommendedForCompletion: boolean;
    mentorName: string;
  } | null;
};

export function AdminCompletionsClient({ items }: { items: CompletionDTO[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const decide = async (
    id: string,
    decision: "APPROVED" | "CHANGES_REQUESTED" | "REJECTED"
  ) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/completions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          adminNote: notes[id] ?? "",
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Action failed." });
      } else {
        setFeedback({ type: "success", text: body.message ?? "Updated." });
        router.refresh();
      }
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

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No internship completion records yet. Records appear automatically after mentors are assigned to selected interns.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
                    {item.studentName}
                  </h2>
                  <p className="text-xs text-secondary">
                    {item.studentEmail} &middot; {item.internshipTitle}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              {item.evaluation ? (
                <div className="mt-4 rounded-xl border border-border bg-background p-4 text-xs">
                  <p className="font-semibold text-espresso">
                    Mentor Evaluation by {item.evaluation.mentorName}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-secondary">
                    <span>Technical: <strong className="text-espresso">{item.evaluation.technicalScore}/10</strong></span>
                    <span>Communication: <strong className="text-espresso">{item.evaluation.communicationScore}/10</strong></span>
                    <span>Reliability: <strong className="text-espresso">{item.evaluation.reliabilityScore}/10</strong></span>
                    <span>Recommended: <strong className="text-primary">{item.evaluation.recommendedForCompletion ? "Yes" : "No"}</strong></span>
                  </div>
                  <p className="mt-2 leading-relaxed text-espresso/90">
                    {item.evaluation.overallSummary}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-secondary">
                  Awaiting final evaluation from assigned mentor before approval can be issued.
                </p>
              )}

              {item.status === "APPROVED" && item.certificateRef ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-champagne/70 px-3.5 py-2 text-xs font-semibold text-espresso">
                  <Award className="h-4 w-4 text-primary" />
                  <span>
                    Certificate Issued: {item.certificateRef} ({formatDate(item.approvedAt)})
                  </span>
                </div>
              ) : (
                item.evaluation && (
                  <div className="mt-4 space-y-3 border-t border-border pt-4">
                    <input
                      value={notes[item.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Optional administrator review note..."
                      className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-xs text-espresso"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => decide(item.id, "APPROVED")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                      >
                        {busyId === item.id && <Loader2 className="h-3 w-3 animate-spin" />}
                        <span>Approve &amp; Issue Certificate</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => decide(item.id, "CHANGES_REQUESTED")}
                        className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-espresso hover:bg-soft-beige"
                      >
                        Request Changes
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => decide(item.id, "REJECTED")}
                        className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
