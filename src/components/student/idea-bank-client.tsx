"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lightbulb, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type IdeaDTO = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
};

export function IdeaBankClient({ ideas }: { ideas: IdeaDTO[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("Sustainable Computing");
  const [summary, setSummary] = useState("");
  const [methodology, setMethodology] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, domain, summary, methodology }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(res.ok ? body.message ?? "Submitted." : body.error ?? "Failed.");
      if (res.ok) {
        setTitle("");
        setSummary("");
        setMethodology("");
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
          <Lightbulb className="h-4 w-4 text-primary" />
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Submit New Idea
          </h2>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3.5 py-2.5 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{msg}</span>
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Idea Title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Concise title of your concept"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Domain
          </label>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option>Sustainable Computing</option>
            <option>Applied AI &amp; Data Science</option>
            <option>Human-Centered EdTech</option>
            <option>Connected Systems &amp; IoT</option>
            <option>Biotechnology</option>
            <option>Cybersecurity</option>
            <option>Emerging Technologies</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Concept Summary
          </label>
          <textarea
            required
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Frame the problem, motivation, and potential impact..."
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Proposed Methodology (Optional)
          </label>
          <textarea
            rows={3}
            value={methodology}
            onChange={(e) => setMethodology(e.target.value)}
            placeholder="Datasets, reading material, or prototype ideas..."
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso focus:border-primary focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Submit Idea</span>
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
          Your Submitted Ideas
        </h2>
        {ideas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            You have not submitted any research ideas yet.
          </div>
        ) : (
          ideas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                    {idea.domain} &middot; {formatDate(idea.createdAt)}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.4rem] font-semibold text-espresso">
                    {idea.title}
                  </h3>
                </div>
                <StatusBadge status={idea.status} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-secondary">
                {idea.summary}
              </p>
              {idea.reviewNote && (
                <p className="mt-3 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                  <span className="font-semibold text-primary">Review Note:</span>{" "}
                  {idea.reviewNote}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
