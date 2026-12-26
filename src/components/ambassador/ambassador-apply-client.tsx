"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

type ExistingApp = {
  college: string;
  department: string;
  academicYear: string;
  skills: string | null;
  interests: string | null;
  leadershipExperience: string | null;
  motivation: string;
  socialLinks: string | null;
  fileId: string | null;
  isDraft: boolean;
  status: string;
  adminNote: string | null;
  assignedRegion: string | null;
};

export function AmbassadorApplyClient({ existing }: { existing: ExistingApp | null }) {
  const router = useRouter();
  const [college, setCollege] = useState(existing?.college ?? "");
  const [department, setDepartment] = useState(existing?.department ?? "");
  const [academicYear, setAcademicYear] = useState(existing?.academicYear ?? "");
  const [skills, setSkills] = useState(existing?.skills ?? "");
  const [interests, setInterests] = useState(existing?.interests ?? "");
  const [leadershipExperience, setLeadershipExperience] = useState(existing?.leadershipExperience ?? "");
  const [motivation, setMotivation] = useState(existing?.motivation ?? "");
  const [socialLinks, setSocialLinks] = useState(existing?.socialLinks ?? "");
  const [fileId, setFileId] = useState(existing?.fileId ?? "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const locked =
    Boolean(existing) &&
    !existing!.isDraft &&
    ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(existing!.status);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "ambassador_application");
      const res = await fetch("/api/ambassador/upload", { method: "POST", body: fd });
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

  const submit = async (e: FormEvent, isDraft: boolean) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/ambassador/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          college,
          department,
          academicYear,
          skills,
          interests,
          leadershipExperience,
          motivation,
          socialLinks,
          fileId,
          isDraft,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg({ ok: res.ok, text: body.message ?? body.error ?? "Saved." });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {existing && (
        <div className="rounded-2xl border border-border bg-navbar p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-secondary">
                Application Status
              </p>
              <p className="mt-1 font-serif text-[1.45rem] font-semibold text-espresso">
                {existing.isDraft ? "Draft Saved" : `Status: ${existing.status.replaceAll("_", " ")}`}
              </p>
            </div>
            <StatusBadge status={existing.status} />
          </div>
          {existing.assignedRegion && (
            <p className="mt-2 text-xs text-espresso">
              <span className="font-semibold text-secondary">Assigned Region:</span> {existing.assignedRegion}
            </p>
          )}
          {existing.adminNote && (
            <p className="mt-2 rounded-lg border border-primary/20 bg-surface p-3 text-xs text-espresso">
              <span className="font-semibold text-primary">Review Note:</span> {existing.adminNote}
            </p>
          )}
          {existing.fileId && (
            <a href={`/api/student/files/${existing.fileId}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
              <FileText className="h-3.5 w-3.5" /> View Attached Supporting Document
            </a>
          )}
        </div>
      )}

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            msg.ok
              ? "border-primary/25 bg-soft-beige text-espresso"
              : "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg.text}</span>
        </div>
      )}

      {!locked && (
        <form onSubmit={(e) => submit(e, false)} className="space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <input required value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Institution / College" className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
            <input required value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department" className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
            <input required value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="Academic Year" className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (e.g. Public Speaking, Python)" className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
            <input value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Areas of interest" className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          </div>
          <textarea rows={3} value={leadershipExperience} onChange={(e) => setLeadershipExperience(e.target.value)} placeholder="Leadership or campus club experience (optional)" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          <textarea required rows={4} value={motivation} onChange={(e) => setMotivation(e.target.value)} placeholder="Motivation statement (minimum 20 characters)..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          <input value={socialLinks} onChange={(e) => setSocialLinks(e.target.value)} placeholder="LinkedIn, GitHub, or portfolio links (optional)" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3.5 py-2.5 text-xs text-secondary hover:border-primary">
            <Upload className="h-4 w-4 text-primary" />
            <span>{uploading ? "Uploading..." : fileId ? "Supporting document attached" : "Attach supporting document / CV (optional)"}</span>
            <input type="file" accept=".pdf,.docx,.txt,.png,.jpg" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={busy || uploading} onClick={(e) => submit(e as unknown as FormEvent, true)} className="rounded-lg border border-border bg-background px-5 py-2.5 text-xs font-semibold text-espresso hover:bg-soft-beige disabled:opacity-60">
              Save Draft
            </button>
            <button type="submit" disabled={busy || uploading} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Submit Application</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
