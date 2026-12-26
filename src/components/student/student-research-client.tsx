"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type ProjectItem = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  objectives: string | null;
  eligibility: string | null;
  durationLabel: string | null;
  mentorName: string | null;
  joinStatus: string | null;
  milestones: Array<{ id: string; title: string; dueDate: string | null; status: string }>;
  submissions: Array<{
    id: string;
    title: string;
    version: number;
    status: string;
    mentorFeedback: string | null;
    fileId: string | null;
    createdAt: string;
  }>;
  tasks: Array<{ id: string; title: string; description: string; dueDate: string | null; status: string }>;
};

export function StudentResearchClient({ projects }: { projects: ProjectItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [activeJoin, setActiveJoin] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [statement, setStatement] = useState("");
  const [reportTitle, setReportTitle] = useState("");
  const [reportSummary, setReportSummary] = useState("");
  const [reportFileId, setReportFileId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const domains = Array.from(new Set(projects.map((p) => p.domain)));
  const visible = projects.filter((p) => {
    if (domainFilter !== "ALL" && p.domain !== domainFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
  });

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
      setFeedback({ ok: res.ok, text: body.message ?? body.error ?? "Done." });
      if (res.ok) {
        setActiveJoin(null);
        setStatement("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "deliverable");
      const res = await fetch("/api/student/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { file?: { id: string; originalName: string }; error?: string };
      if (res.ok && body.file) {
        setReportFileId(body.file.id);
        setFeedback({ ok: true, text: `Uploaded ${body.file.originalName}` });
      } else {
        setFeedback({ ok: false, text: body.error ?? "Upload failed." });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleReportSubmit = async (e: FormEvent, researchId: string) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/student/research/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          researchId,
          title: reportTitle,
          summary: reportSummary,
          fileId: reportFileId,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setFeedback({ ok: res.ok, text: body.message ?? body.error ?? "Done." });
      if (res.ok) {
        setActiveReport(null);
        setReportTitle("");
        setReportSummary("");
        setReportFileId("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search research projects..."
          className="min-w-[220px] flex-1 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso"
        />
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-espresso"
        >
          <option value="ALL">All Domains</option>
          {domains.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-primary/25 bg-soft-beige text-espresso"
              : "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <AlertCircle className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {visible.map((p) => (
          <article key={p.id} className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full border border-border bg-background px-3 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                {p.domain}
              </span>
              {p.joinStatus && <StatusBadge status={p.joinStatus} />}
            </div>

            <h2 className="mt-3 font-serif text-[1.5rem] font-semibold text-espresso">{p.title}</h2>
            <p className="mt-1 text-xs text-secondary">
              Mentor: {p.mentorName ?? "To be assigned"} {p.durationLabel ? `· ${p.durationLabel}` : ""}
            </p>
            <p className="mt-3 text-sm text-secondary">{p.summary}</p>
            {p.objectives && <p className="mt-2 text-xs text-espresso"><span className="font-semibold text-secondary">Objectives:</span> {p.objectives}</p>}
            {p.eligibility && <p className="mt-1 text-xs text-espresso"><span className="font-semibold text-secondary">Eligibility:</span> {p.eligibility}</p>}

            {p.milestones.length > 0 && (
              <div className="mt-4 border-t border-border pt-3">
                <p className="mb-2 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-secondary">Milestones</p>
                <ul className="space-y-1.5">
                  {p.milestones.map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background px-3 py-1.5 text-xs">
                      <span className="text-espresso">{m.title}</span>
                      <span className="flex items-center gap-2">
                        {m.dueDate && <span className="text-secondary">{formatDate(m.dueDate)}</span>}
                        <StatusBadge status={m.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p.joinStatus === "APPROVED" && (
              <div className="mt-4 space-y-3 border-t border-border pt-4">
                {p.tasks.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-secondary">Assigned Tasks</p>
                    <ul className="space-y-1.5">
                      {p.tasks.map((t) => (
                        <li key={t.id} className="rounded-lg border border-border bg-navbar p-2.5 text-xs">
                          <div className="flex justify-between gap-2">
                            <span className="font-semibold text-espresso">{t.title}</span>
                            <StatusBadge status={t.status} />
                          </div>
                          <p className="mt-1 text-secondary">{t.description}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {p.submissions.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-secondary">My Progress Reports</p>
                    <ul className="space-y-2">
                      {p.submissions.map((s) => (
                        <li key={s.id} className="rounded-lg border border-border bg-background p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-espresso">{s.title} (v{s.version})</span>
                            <StatusBadge status={s.status} />
                          </div>
                          {s.fileId && (
                            <a href={`/api/student/files/${s.fileId}`} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-primary hover:underline">
                              <FileText className="h-3 w-3" /> Attachment
                            </a>
                          )}
                          {s.mentorFeedback && (
                            <p className="mt-2 rounded bg-soft-beige p-2 text-espresso">
                              <span className="font-semibold text-primary">Mentor Feedback:</span> {s.mentorFeedback}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeReport === p.id ? (
                  <form onSubmit={(e) => handleReportSubmit(e, p.id)} className="space-y-2.5">
                    <input required value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} placeholder="Progress Report Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
                    <textarea required rows={3} value={reportSummary} onChange={(e) => setReportSummary(e.target.value)} placeholder="Summary of progress, findings, and next steps..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2 text-xs text-secondary">
                      <Upload className="h-3.5 w-3.5 text-primary" />
                      <span>{uploading ? "Uploading..." : reportFileId ? "Document attached" : "Attach report PDF/DOCX (optional)"}</span>
                      <input type="file" accept=".pdf,.docx,.txt,.png,.jpg" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" disabled={busy || uploading} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                        {busy && <Loader2 className="h-3 w-3 animate-spin" />} Submit Report
                      </button>
                      <button type="button" onClick={() => setActiveReport(null)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" onClick={() => setActiveReport(p.id)} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                    Submit Progress Report
                  </button>
                )}
              </div>
            )}

            {!p.joinStatus && (
              <div className="mt-4 border-t border-border pt-4">
                {activeJoin === p.id ? (
                  <form onSubmit={(e) => handleJoin(e, p.id)} className="space-y-2.5">
                    <textarea required rows={3} value={statement} onChange={(e) => setStatement(e.target.value)} placeholder="Briefly share your interest and background..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
                    <div className="flex gap-2">
                      <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                        {busy && <Loader2 className="h-3 w-3 animate-spin" />} Request to Join
                      </button>
                      <button type="button" onClick={() => setActiveJoin(null)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" onClick={() => setActiveJoin(p.id)} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                    Request to Join
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
