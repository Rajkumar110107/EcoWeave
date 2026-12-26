"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type TaskDTO = {
  id: string;
  title: string;
  instructions: string;
  deliverableSpec: string | null;
  dueDate: string | null;
  status: string;
  submissionNote: string | null;
  evidenceFileId: string | null;
  adminFeedback: string | null;
};

export function AmbassadorActivitiesClient({ tasks }: { tasks: TaskDTO[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [fileId, setFileId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "ambassador_evidence");
      const res = await fetch("/api/ambassador/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { file?: { id: string; originalName: string }; error?: string };
      if (res.ok && body.file) {
        setFileId(body.file.id);
        setMsg(`Uploaded ${body.file.originalName}`);
      } else {
        setMsg(body.error ?? "Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const submitTask = async (e: FormEvent, taskId: string) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/ambassador/tasks/${taskId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionNote: note, evidenceFileId: fileId }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Submitted.");
      if (res.ok) {
        setOpenId(null);
        setNote("");
        setFileId("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No ambassador tasks have been assigned yet.
        </div>
      ) : (
        tasks.map((t) => (
          <article key={t.id} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">{t.title}</h3>
                <p className="mt-1 text-xs text-secondary">
                  {t.dueDate ? `Due ${formatDate(t.dueDate)}` : "No deadline set"}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </div>
            <p className="mt-3 text-sm text-secondary">{t.instructions}</p>
            {t.deliverableSpec && (
              <p className="mt-2 text-xs text-espresso">
                <span className="font-semibold text-secondary">Expected Deliverable:</span> {t.deliverableSpec}
              </p>
            )}
            {t.evidenceFileId && (
              <a href={`/api/student/files/${t.evidenceFileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                <FileText className="h-3.5 w-3.5" /> View Submitted Evidence
              </a>
            )}
            {t.adminFeedback && (
              <p className="mt-3 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                <span className="font-semibold text-primary">Admin Feedback:</span> {t.adminFeedback}
              </p>
            )}

            {["TODO", "REVISION_REQUESTED"].includes(t.status) && (
              <div className="mt-4 border-t border-border pt-4">
                {openId === t.id ? (
                  <form onSubmit={(e) => submitTask(e, t.id)} className="space-y-3">
                    <textarea required rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Describe the activity completed and key outcomes..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2 text-xs text-secondary">
                      <Upload className="h-3.5 w-3.5 text-primary" />
                      <span>{uploading ? "Uploading..." : fileId ? "Evidence attached" : "Attach supporting evidence (optional)"}</span>
                      <input type="file" accept=".pdf,.docx,.txt,.png,.jpg" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" disabled={busy || uploading} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">
                        {busy && <Loader2 className="h-3 w-3 animate-spin" />} Submit Report
                      </button>
                      <button type="button" onClick={() => setOpenId(null)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" onClick={() => setOpenId(t.id)} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                    Submit Activity Report
                  </button>
                )}
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
}
