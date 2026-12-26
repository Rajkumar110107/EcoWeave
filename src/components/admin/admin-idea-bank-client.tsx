"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type IdeaDTO = {
  id: string;
  studentName: string;
  studentEmail: string;
  title: string;
  domain: string;
  category: string | null;
  problemStatement: string | null;
  proposedSolution: string | null;
  summary: string;
  status: string;
  reviewNote: string | null;
  fileId: string | null;
  createdAt: string;
};

export function AdminIdeaBankClient({ ideas }: { ideas: IdeaDTO[] }) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const visible = ideas.filter((i) => {
    if (filterStatus !== "ALL" && i.status !== filterStatus) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      i.title.toLowerCase().includes(q) ||
      i.domain.toLowerCase().includes(q) ||
      i.studentName.toLowerCase().includes(q)
    );
  });

  const review = async (id: string, status: string) => {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/idea-bank/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          category: categories[id] ?? "",
          reviewNote: notes[id] ?? "",
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Updated.");
      if (res.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, domain, or student..."
          className="min-w-[240px] flex-1 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="REVISION_REQUESTED">Revision Requested</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No submitted ideas match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((idea) => (
            <article key={idea.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {idea.domain} · {formatDate(idea.createdAt)} · {idea.studentName} ({idea.studentEmail})
                  </p>
                  <h3 className="mt-1 font-serif text-[1.4rem] font-semibold text-espresso">
                    {idea.title}
                  </h3>
                </div>
                <StatusBadge status={idea.status} />
              </div>

              <p className="mt-3 text-sm text-secondary">{idea.summary}</p>
              {idea.problemStatement && (
                <p className="mt-2 text-xs text-espresso">
                  <span className="font-semibold text-secondary">Problem:</span> {idea.problemStatement}
                </p>
              )}
              {idea.proposedSolution && (
                <p className="mt-1 text-xs text-espresso">
                  <span className="font-semibold text-secondary">Proposed Solution:</span> {idea.proposedSolution}
                </p>
              )}
              {idea.fileId && (
                <a
                  href={`/api/student/files/${idea.fileId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <FileText className="h-3.5 w-3.5" /> View Supporting Document
                </a>
              )}

              <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <input
                  value={categories[idea.id] ?? idea.category ?? ""}
                  onChange={(e) => setCategories((p) => ({ ...p, [idea.id]: e.target.value }))}
                  placeholder="Category tag (e.g. Applied AI)"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs"
                />
                <input
                  value={notes[idea.id] ?? idea.reviewNote ?? ""}
                  onChange={(e) => setNotes((p) => ({ ...p, [idea.id]: e.target.value }))}
                  placeholder="Review note / feedback to student"
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {["UNDER_REVIEW", "APPROVED", "REVISION_REQUESTED", "REJECTED", "ARCHIVED"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={busyId === idea.id}
                    onClick={() => review(idea.id, st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      st === "APPROVED"
                        ? "bg-primary text-surface hover:bg-espresso"
                        : st === "REJECTED"
                          ? "border border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
                          : "border border-border bg-background text-espresso hover:bg-soft-beige"
                    }`}
                  >
                    {st.replaceAll("_", " ")}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
