"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type ResearchDTO = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  mentorName: string | null;
  joinStatus: string | null;
  milestones: Array<{
    id: string;
    title: string;
    dueDate: string | null;
    status: string;
  }>;
};

export function ResearchHubClient({ projects }: { projects: ResearchDTO[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [statement, setStatement] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleJoin = async (e: FormEvent, researchId: string) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/student/research/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ researchId, statement }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Request failed." });
      } else {
        setFeedback({ type: "success", text: body.message ?? "Request sent." });
        setOpenId(null);
        setStatement("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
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

      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((p) => (
          <article
            key={p.id}
            className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full border border-border bg-background px-3 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                {p.domain}
              </span>
              {p.joinStatus && <StatusBadge status={p.joinStatus} />}
            </div>

            <h2 className="mt-4 font-serif text-[1.55rem] font-semibold text-espresso">
              {p.title}
            </h2>
            <p className="mt-2 text-xs text-secondary">
              Mentor: {p.mentorName ?? "To be assigned"}
            </p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-secondary">
              {p.summary}
            </p>

            {p.milestones.length > 0 && (
              <div className="mt-5 border-t border-border pt-4">
                <p className="mb-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Milestones
                </p>
                <ul className="space-y-2">
                  {p.milestones.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background px-3 py-2 text-xs"
                    >
                      <span className="text-espresso">{m.title}</span>
                      <span className="flex items-center gap-2">
                        {m.dueDate && (
                          <span className="text-secondary">{formatDate(m.dueDate)}</span>
                        )}
                        <StatusBadge status={m.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 border-t border-border pt-4">
              {p.joinStatus ? (
                <p className="text-xs font-medium text-primary">
                  Request status: {p.joinStatus.toLowerCase()}
                </p>
              ) : openId === p.id ? (
                <form onSubmit={(e) => handleJoin(e, p.id)} className="space-y-3">
                  <textarea
                    required
                    rows={3}
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    placeholder="Briefly describe your research interest and relevant background..."
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                    >
                      {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                      <span>Submit Request</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenId(null)}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-espresso"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenId(p.id)}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  Request to Join
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
