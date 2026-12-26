"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LifeBuoy, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type TicketDTO = {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  response: string | null;
  createdAt: string;
};

export function SupportClient({ tickets }: { tickets: TicketDTO[] }) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Internships");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/student/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, category, message }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setFeedback(res.ok ? body.message ?? "Submitted." : body.error ?? "Failed.");
      if (res.ok) {
        setSubject("");
        setMessage("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-5"
      >
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-4 w-4 text-primary" />
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Open Support Request
          </h2>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3.5 py-2.5 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{feedback}</span>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Subject
          </label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief topic summary"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso"
          >
            <option>Internships</option>
            <option>Courses &amp; Learning</option>
            <option>Research</option>
            <option>Payments &amp; Receipts</option>
            <option>Documents &amp; Certificates</option>
            <option>Technical Issue</option>
            <option>General</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Message
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe how our team can help..."
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Submit Ticket</span>
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
          Your Support Tickets
        </h2>
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No support requests submitted yet.
          </div>
        ) : (
          tickets.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {t.category} &middot; {formatDate(t.createdAt)}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">
                    {t.subject}
                  </h3>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-2.5 text-sm text-secondary">{t.message}</p>
              {t.response && (
                <p className="mt-3 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                  <span className="font-semibold text-primary">Response:</span>{" "}
                  {t.response}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
