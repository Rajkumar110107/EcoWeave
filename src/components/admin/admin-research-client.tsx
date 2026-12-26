"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CheckCircle2, FlaskConical, Loader2, Trash2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { RESEARCH_DOMAINS_LIST } from "@/lib/research-helpers";
import { formatDate } from "@/lib/student-helpers";

type ProjectDTO = {
  id: string;
  title: string;
  domain: string;
  summary: string;
  status: string;
  isPublic: boolean;
  isOpen: boolean;
  durationLabel: string | null;
  participantLimit: number | null;
  mentorName: string | null;
  mentorId: string | null;
  approvedCount: number;
  requestsCount: number;
};

type RequestDTO = {
  id: string;
  studentName: string;
  studentEmail: string;
  projectTitle: string;
  statement: string;
  status: string;
  createdAt: string;
};

type PublicationDTO = {
  id: string;
  title: string;
  authors: string;
  domain: string;
  doi: string | null;
  externalUrl: string | null;
  isPublic: boolean;
  publishedDate: string | null;
  hasFile: boolean;
};

type MentorOption = { id: string; name: string; email: string };

export function AdminResearchClient({
  projects,
  requests,
  publications,
  mentors,
}: {
  projects: ProjectDTO[];
  requests: RequestDTO[];
  publications: PublicationDTO[];
  mentors: MentorOption[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"projects" | "requests" | "publications">("projects");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Project form
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState<string>(RESEARCH_DOMAINS_LIST[0]);
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [objectives, setObjectives] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [durationLabel, setDurationLabel] = useState("");
  const [participantLimit, setParticipantLimit] = useState("");
  const [mentorId, setMentorId] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">("PUBLISHED");
  const [isPublic, setIsPublic] = useState(true);

  // Publication form
  const [pubTitle, setPubTitle] = useState("");
  const [pubAuthors, setPubAuthors] = useState("");
  const [pubDomain, setPubDomain] = useState<string>(RESEARCH_DOMAINS_LIST[0]);
  const [pubAbstract, setPubAbstract] = useState("");
  const [pubDate, setPubDate] = useState("");
  const [pubRefs, setPubRefs] = useState("");
  const [pubDoi, setPubDoi] = useState("");
  const [pubUrl, setPubUrl] = useState("");
  const [pubPublic, setPubPublic] = useState(false);
  const [pubFileId, setPubFileId] = useState("");
  const [uploading, setUploading] = useState(false);

  const createProject = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          domain,
          summary,
          description,
          objectives,
          eligibility,
          durationLabel,
          participantLimit: participantLimit ? Number(participantLimit) : null,
          mentorId,
          status,
          isPublic,
          isOpen: status === "PUBLISHED",
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ type: res.ok ? "ok" : "err", text: body.message ?? body.error ?? "Done." });
      if (res.ok) {
        setTitle("");
        setSummary("");
        setDescription("");
        setObjectives("");
        setEligibility("");
        setDurationLabel("");
        setParticipantLimit("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const updateProjectStatus = async (id: string, nextStatus: string, isOpen: boolean, nextPublic: boolean) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/research/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, isOpen, isPublic: nextPublic }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ type: res.ok ? "ok" : "err", text: body.message ?? body.error ?? "Updated." });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async (id: string) => {
    if (!confirm("Delete this research project and its associated records?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/research/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const reviewRequest = async (id: string, nextStatus: "APPROVED" | "REJECTED") => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/research/requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ type: res.ok ? "ok" : "err", text: body.message ?? body.error ?? "Updated." });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const uploadPubFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "publication");
      const res = await fetch("/api/ambassador/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { file?: { id: string; originalName: string }; error?: string };
      if (res.ok && body.file) {
        setPubFileId(body.file.id);
        setMsg({ type: "ok", text: `Uploaded ${body.file.originalName}` });
      } else {
        setMsg({ type: "err", text: body.error ?? "Upload failed." });
      }
    } finally {
      setUploading(false);
    }
  };

  const createPublication = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pubTitle,
          authors: pubAuthors,
          domain: pubDomain,
          abstract: pubAbstract,
          publishedDate: pubDate,
          references: pubRefs,
          doi: pubDoi,
          externalUrl: pubUrl,
          fileId: pubFileId,
          isPublic: pubPublic,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ type: res.ok ? "ok" : "err", text: body.message ?? body.error ?? "Saved." });
      if (res.ok) {
        setPubTitle("");
        setPubAuthors("");
        setPubAbstract("");
        setPubDate("");
        setPubRefs("");
        setPubDoi("");
        setPubUrl("");
        setPubFileId("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const togglePubVisibility = async (id: string, next: boolean) => {
    const res = await fetch(`/api/admin/publications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: next }),
    });
    if (res.ok) router.refresh();
  };

  const deletePublication = async (id: string) => {
    if (!confirm("Delete this publication record?")) return;
    const res = await fetch(`/api/admin/publications/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "projects", label: `Research Projects (${projects.length})` },
          { id: "requests", label: `Participation Requests (${requests.length})` },
          { id: "publications", label: `Publications (${publications.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-primary text-surface"
                : "border border-border bg-surface text-espresso hover:bg-soft-beige"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            msg.type === "ok"
              ? "border-primary/25 bg-soft-beige text-espresso"
              : "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg.text}</span>
        </div>
      )}

      {tab === "projects" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={createProject}
            className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-primary" />
              <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
                Create Research Project
              </h2>
            </div>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <select value={domain} onChange={(e) => setDomain(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {RESEARCH_DOMAINS_LIST.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={mentorId} onChange={(e) => setMentorId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="">Assign Mentor (Optional)</option>
                {mentors.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
              </select>
            </div>
            <input required value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Concise summary" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Full project description" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea rows={2} value={objectives} onChange={(e) => setObjectives(e.target.value)} placeholder="Objectives (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea rows={2} value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="Eligibility criteria (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} placeholder="Duration (e.g. 12 Weeks)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
              <input type="number" min={1} value={participantLimit} onChange={(e) => setParticipantLimit(e.target.value)} placeholder="Participant limit" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-espresso">
              <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED")} className="rounded-lg border border-border bg-background px-3 py-1.5">
                <option value="PUBLISHED">Publish Immediately</option>
                <option value="DRAFT">Save as Draft</option>
              </select>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
                Publicly visible
              </label>
            </div>
            <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Research Project</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
                No research projects created yet.
              </div>
            ) : (
              projects.map((p) => (
                <article key={p.id} className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                        {p.domain} {p.durationLabel ? `· ${p.durationLabel}` : ""}
                      </p>
                      <h3 className="font-serif text-[1.35rem] font-semibold text-espresso">{p.title}</h3>
                      <p className="mt-1 text-xs text-secondary">
                        Mentor: {p.mentorName ?? "Unassigned"} · Approved: {p.approvedCount}
                        {p.participantLimit ? `/${p.participantLimit}` : ""} · Requests: {p.requestsCount}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={p.status} />
                      <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[0.66rem] text-secondary">
                        {p.isPublic ? "Public" : "Internal"}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-secondary">{p.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => updateProjectStatus(p.id, "PUBLISHED", true, true)} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige">Publish</button>
                    <button type="button" onClick={() => updateProjectStatus(p.id, "COMPLETED", false, p.isPublic)} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige">Mark Complete</button>
                    <button type="button" onClick={() => updateProjectStatus(p.id, "ARCHIVED", false, false)} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-secondary hover:bg-soft-beige">Archive</button>
                    <button type="button" onClick={() => deleteProject(p.id)} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[#8E3B2E]/25 bg-[#FDF1EE] px-3 py-1.5 text-xs font-medium text-[#7D2E22]">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
              No student participation requests yet.
            </div>
          ) : (
            requests.map((r) => (
              <article key={r.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                      {r.projectTitle} · {formatDate(r.createdAt)}
                    </p>
                    <h3 className="font-serif text-[1.25rem] font-semibold text-espresso">
                      {r.studentName} <span className="text-xs font-sans font-normal text-secondary">({r.studentEmail})</span>
                    </h3>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-2 text-sm text-secondary">{r.statement}</p>
                {r.status === "PENDING" && (
                  <div className="mt-4 flex gap-2">
                    <button type="button" disabled={busy} onClick={() => reviewRequest(r.id, "APPROVED")} className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-surface hover:bg-espresso">Approve</button>
                    <button type="button" disabled={busy} onClick={() => reviewRequest(r.id, "REJECTED")} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-1.5 text-xs font-semibold text-[#6B271D]">Reject</button>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {tab === "publications" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={createPublication} className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Add Publication</h2>
            </div>
            <input required value={pubTitle} onChange={(e) => setPubTitle(e.target.value)} placeholder="Publication Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input required value={pubAuthors} onChange={(e) => setPubAuthors(e.target.value)} placeholder="Authors (comma-separated)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <select value={pubDomain} onChange={(e) => setPubDomain(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {RESEARCH_DOMAINS_LIST.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <input type="date" value={pubDate} onChange={(e) => setPubDate(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <textarea required rows={3} value={pubAbstract} onChange={(e) => setPubAbstract(e.target.value)} placeholder="Abstract" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea rows={2} value={pubRefs} onChange={(e) => setPubRefs(e.target.value)} placeholder="References (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={pubDoi} onChange={(e) => setPubDoi(e.target.value)} placeholder="DOI (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
              <input value={pubUrl} onChange={(e) => setPubUrl(e.target.value)} placeholder="External URL (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2 text-xs text-secondary hover:border-primary">
              <Upload className="h-4 w-4 text-primary" />
              <span>{uploading ? "Uploading..." : pubFileId ? "Document attached" : "Attach PDF / Document (optional)"}</span>
              <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => uploadPubFile(e.target.files?.[0] ?? null)} />
            </label>
            <label className="flex items-center gap-2 text-xs text-espresso">
              <input type="checkbox" checked={pubPublic} onChange={(e) => setPubPublic(e.target.checked)} />
              Approve for public viewing on /research/publications
            </label>
            <button disabled={busy || uploading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Publication</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {publications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
                No publications recorded yet. Only verified real publications should be added.
              </div>
            ) : (
              publications.map((pub) => (
                <article key={pub.id} className="rounded-2xl border border-border bg-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                        {pub.domain} {pub.publishedDate ? `· ${formatDate(pub.publishedDate)}` : ""}
                      </p>
                      <h3 className="font-serif text-[1.3rem] font-semibold text-espresso">{pub.title}</h3>
                      <p className="text-xs text-secondary">{pub.authors}</p>
                    </div>
                    <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[0.66rem] font-semibold text-espresso">
                      {pub.isPublic ? "Public" : "Hidden"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => togglePubVisibility(pub.id, !pub.isPublic)} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige">
                      {pub.isPublic ? "Hide from Public" : "Make Public"}
                    </button>
                    {pub.hasFile && pub.isPublic && (
                      <a href={`/api/publications/${pub.id}/file`} target="_blank" rel="noreferrer" className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-primary hover:underline">
                        View Document
                      </a>
                    )}
                    <button type="button" onClick={() => deletePublication(pub.id)} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[#8E3B2E]/25 bg-[#FDF1EE] px-3 py-1.5 text-xs text-[#7D2E22]">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
