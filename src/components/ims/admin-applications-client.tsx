"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

export type AdminApplicationDTO = {
  id: string;
  internshipId: string;
  internshipTitle: string;
  domain: string;
  studentName: string;
  studentEmail: string;
  college: string;
  department: string;
  degree: string;
  academicYear: string;
  skills: string;
  status: string;
  coverNote: string;
  answers: Record<string, string>;
  resumeFileId: string | null;
  decisionNote: string;
  internalNotes: string;
  infoRequested: boolean;
  infoRequestMessage: string;
  submittedAt: string;
  history: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    changedByName: string;
    note: string | null;
    createdAt: string;
  }>;
};

export function AdminApplicationsClient({
  applications,
  internships,
}: {
  applications: AdminApplicationDTO[];
  internships: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [internshipFilter, setInternshipFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<AdminApplicationDTO | null>(null);

  const [nextStatus, setNextStatus] = useState("UNDER_REVIEW");
  const [decisionNote, setDecisionNote] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [infoRequested, setInfoRequested] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (internshipFilter !== "ALL" && a.internshipId !== internshipFilter) return false;
      if (dateFilter && a.submittedAt.slice(0, 10) < dateFilter) return false;
      if (
        q &&
        !a.studentName.toLowerCase().includes(q) &&
        !a.studentEmail.toLowerCase().includes(q) &&
        !a.internshipTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [applications, query, statusFilter, internshipFilter, dateFilter]);

  const openReview = (app: AdminApplicationDTO) => {
    setSelected(app);
    setNextStatus(app.status);
    setDecisionNote(app.decisionNote);
    setInternalNotes(app.internalNotes);
    setInfoRequested(app.infoRequested);
    setInfoMessage(app.infoRequestMessage);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/applications/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          decisionNote,
          internalNotes,
          infoRequested,
          infoRequestMessage: infoMessage,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Update failed." });
      } else {
        setFeedback({ type: "success", text: body.message ?? "Updated." });
        setSelected(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const exportUrl = `/api/admin/applications/export?${new URLSearchParams({
    ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
    ...(internshipFilter !== "ALL" ? { internshipId: internshipFilter } : {}),
  }).toString()}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-1 flex-wrap gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student or internship..."
              className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-xs text-espresso"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
          <select value={internshipFilter} onChange={(e) => setInternshipFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
            <option value="ALL">All Internships</option>
            {internships.map((i) => (
              <option key={i.id} value={i.id}>{i.title}</option>
            ))}
          </select>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
        </div>

        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-soft-beige px-4 py-2 text-xs font-semibold text-espresso hover:bg-champagne/80"
        >
          <Download className="h-3.5 w-3.5 text-primary" />
          <span>Export CSV</span>
        </a>
      </div>

      {feedback && !selected && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Internship</th>
                <th className="py-3 pr-4">Submitted</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-secondary">
                    No applications found.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id}>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-espresso">{app.studentName}</p>
                      <p className="text-xs text-secondary">{app.studentEmail}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-espresso">{app.internshipTitle}</p>
                      <p className="text-xs text-secondary">{app.domain}</p>
                    </td>
                    <td className="py-4 pr-4 text-xs text-secondary">{formatDate(app.submittedAt)}</td>
                    <td className="py-4 pr-4"><StatusBadge status={app.status} /></td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openReview(app)}
                        className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Drawer / Modal */}
      {selected && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSelected(null)} className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]" />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
                  Application Review
                </p>
                <h2 className="mt-1 font-serif text-[1.7rem] font-semibold text-espresso">
                  {selected.studentName}
                </h2>
                <p className="text-xs text-secondary">
                  {selected.studentEmail} &middot; {selected.internshipTitle}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-xl border border-border bg-background p-4 text-xs sm:grid-cols-2">
              <p><span className="text-secondary">College:</span> <strong className="text-espresso">{selected.college || "—"}</strong></p>
              <p><span className="text-secondary">Department:</span> <strong className="text-espresso">{selected.department || "—"}</strong></p>
              <p><span className="text-secondary">Degree / Year:</span> <strong className="text-espresso">{selected.degree || "—"} {selected.academicYear}</strong></p>
              <p><span className="text-secondary">Skills:</span> <strong className="text-espresso">{selected.skills || "—"}</strong></p>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Cover Note</p>
              <p className="rounded-xl border border-border bg-navbar p-3.5 text-xs leading-relaxed text-espresso">
                {selected.coverNote || "No cover note submitted."}
              </p>
              {selected.resumeFileId && (
                <a
                  href={`/api/student/files/${selected.resumeFileId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Open Uploaded Document</span>
                </a>
              )}
            </div>

            {Object.keys(selected.answers).length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Question Responses</p>
                <div className="space-y-2">
                  {Object.entries(selected.answers).map(([q, a]) => (
                    <div key={q} className="rounded-lg border border-border bg-background p-3 text-xs">
                      <p className="font-semibold text-espresso">{q}</p>
                      <p className="mt-1 text-secondary">{a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {feedback?.type === "error" && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-2 text-xs text-[#6B271D]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4 border-t border-border pt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Status</label>
                  <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
                    <option value="SUBMITTED">Submitted</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="SELECTED">Selected</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="WITHDRAWN">Withdrawn</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pt-6 text-xs font-medium text-espresso">
                  <input type="checkbox" checked={infoRequested} onChange={(e) => setInfoRequested(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
                  <span>Request additional information</span>
                </label>
              </div>

              {infoRequested && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Information Request Message (Visible to Student)</label>
                  <textarea rows={2} value={infoMessage} onChange={(e) => setInfoMessage(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Decision Note (Visible to Student)</label>
                <textarea rows={2} value={decisionNote} onChange={(e) => setDecisionNote(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.1em] text-secondary">Internal Review Notes (Admin Only)</label>
                <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="w-full rounded-lg border border-border bg-navbar px-3 py-2 text-xs text-espresso" />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso">
                  Close
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Decision</span>
                </button>
              </div>
            </form>

            {selected.history.length > 0 && (
              <div className="mt-6 border-t border-border pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Status History</p>
                <ul className="space-y-2 text-xs">
                  {selected.history.map((h) => (
                    <li key={h.id} className="rounded-lg bg-background px-3 py-2 text-secondary">
                      <span className="font-semibold text-espresso">
                        {h.fromStatus ?? "NEW"} &rarr; {h.toStatus}
                      </span>{" "}
                      by {h.changedByName} &middot; {formatDate(h.createdAt)}
                      {h.note && <span className="block italic text-espresso/80">{h.note}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
