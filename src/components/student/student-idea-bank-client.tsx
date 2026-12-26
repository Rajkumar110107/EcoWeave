"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Lightbulb, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { RESEARCH_DOMAINS_LIST } from "@/lib/research-helpers";
import { formatDate } from "@/lib/student-helpers";

export type StudentIdeaDTO = {
  id: string;
  title: string;
  domain: string;
  category: string | null;
  problemStatement: string | null;
  proposedSolution: string | null;
  summary: string;
  methodology: string | null;
  fileId: string | null;
  status: string;
  reviewNote: string | null;
  createdAt: string;
};

export function StudentIdeaBankClient({ ideas }: { ideas: StudentIdeaDTO[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState<string>(RESEARCH_DOMAINS_LIST[0]);
  const [problemStatement, setProblemStatement] = useState("");
  const [proposedSolution, setProposedSolution] = useState("");
  const [summary, setSummary] = useState("");
  const [methodology, setMethodology] = useState("");
  const [fileId, setFileId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setProblemStatement("");
    setProposedSolution("");
    setSummary("");
    setMethodology("");
    setFileId("");
  };

  const loadForEdit = (idea: StudentIdeaDTO) => {
    setEditingId(idea.id);
    setTitle(idea.title);
    setDomain(idea.domain);
    setProblemStatement(idea.problemStatement ?? "");
    setProposedSolution(idea.proposedSolution ?? "");
    setSummary(idea.summary);
    setMethodology(idea.methodology ?? "");
    setFileId(idea.fileId ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        setFileId(body.file.id);
        setMsg({ ok: true, text: `Attached ${body.file.originalName}` });
      } else {
        setMsg({ ok: false, text: body.error ?? "Upload failed." });
      }
    } finally {
      setUploading(false);
    }
  };

  const submitIdea = async (e: FormEvent, isDraft: boolean) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/idea-bank", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId && { id: editingId }),
          title,
          domain,
          problemStatement,
          proposedSolution,
          summary,
          methodology,
          fileId,
          isDraft,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ ok: res.ok, text: body.message ?? body.error ?? "Done." });
      if (res.ok) {
        resetForm();
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={(e) => submitIdea(e, false)}
        className="space-y-3.5 rounded-2xl border border-border bg-surface p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
              {editingId ? "Edit Draft Idea" : "Submit Innovation Idea"}
            </h2>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-medium text-secondary hover:text-espresso">
              Cancel Edit
            </button>
          )}
        </div>

        {msg && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
              msg.ok
                ? "border-primary/25 bg-soft-beige text-espresso"
                : "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg.text}</span>
          </div>
        )}

        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Idea Title" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        <select value={domain} onChange={(e) => setDomain(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso">
          {RESEARCH_DOMAINS_LIST.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <textarea rows={2} value={problemStatement} onChange={(e) => setProblemStatement(e.target.value)} placeholder="Problem statement (what gap does this address?)" className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso" />
        <textarea rows={2} value={proposedSolution} onChange={(e) => setProposedSolution(e.target.value)} placeholder="Proposed solution" className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso" />
        <textarea required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Concept summary (required)" className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso" />
        <textarea rows={2} value={methodology} onChange={(e) => setMethodology(e.target.value)} placeholder="Methodology or initial references (optional)" className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso" />

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3.5 py-2.5 text-xs text-secondary hover:border-primary">
          <Upload className="h-4 w-4 text-primary" />
          <span>{uploading ? "Uploading..." : fileId ? "Supporting document attached" : "Attach supporting doc (PDF/DOCX/TXT/Image)"}</span>
          <input type="file" accept=".pdf,.docx,.txt,.png,.jpg,.jpeg" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy || uploading}
            onClick={(e) => submitIdea(e as unknown as FormEvent, true)}
            className="flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-xs font-semibold text-espresso hover:bg-soft-beige disabled:opacity-60"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={busy || uploading}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Submit for Review</span>
          </button>
        </div>
      </form>

      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
          My Idea Bank Records
        </h2>
        {ideas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No ideas saved or submitted yet.
          </div>
        ) : (
          ideas.map((idea) => (
            <article key={idea.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {idea.domain} {idea.category ? `· ${idea.category}` : ""} · {formatDate(idea.createdAt)}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">
                    {idea.title}
                  </h3>
                </div>
                <StatusBadge status={idea.status} />
              </div>
              <p className="mt-2.5 text-sm text-secondary">{idea.summary}</p>
              {idea.fileId && (
                <a href={`/api/student/files/${idea.fileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                  <FileText className="h-3.5 w-3.5" /> View Attached Document
                </a>
              )}
              {idea.reviewNote && (
                <p className="mt-3 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                  <span className="font-semibold text-primary">Feedback:</span> {idea.reviewNote}
                </p>
              )}
              {(idea.status === "DRAFT" || idea.status === "REVISION_REQUESTED") && (
                <button
                  type="button"
                  onClick={() => loadForEdit(idea)}
                  className="mt-3 rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-espresso hover:bg-soft-beige"
                >
                  Edit &amp; Resubmit
                </button>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
