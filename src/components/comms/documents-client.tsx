"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, FileText, Loader2, ShieldAlert, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate, formatEnumLabel } from "@/lib/student-helpers";
import { DOCUMENT_CATEGORIES } from "@/lib/validation/comms";

type DocDTO = {
  id: string;
  originalName: string;
  ownerName: string;
  category: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: string;
  verificationStatus: string;
  reviewNote: string | null;
  createdAt: string;
};

export function DocumentsClient({
  isAdmin,
  storageSummary,
  documents,
}: {
  isAdmin: boolean;
  storageSummary: { provider: "S3" | "LOCAL"; configuredForProduction: boolean; note: string };
  documents: DocDTO[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState<string>("GENERAL");
  const [file, setFile] = useState<File | null>(null);
  const [replacesId, setReplacesId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const uploadDoc = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      if (replacesId) fd.append("replacesId", replacesId);
      const res = await fetch("/api/documents/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { error?: string; file?: { originalName: string } };
      setMsg({
        ok: res.ok,
        text: res.ok ? `Uploaded ${data.file?.originalName ?? "document"}.` : data.error ?? "Upload failed.",
      });
      if (res.ok) {
        setFile(null);
        setReplacesId(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const reviewDoc = async (id: string, verificationStatus: "VERIFIED" | "REJECTED") => {
    const res = await fetch(`/api/documents/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus, reviewNote: reviewNotes[id] ?? "" }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setMsg({ ok: res.ok, text: data.message ?? data.error ?? "Updated." });
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-6">
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
          storageSummary.configuredForProduction
            ? "border-primary/25 bg-soft-beige text-espresso"
            : "border-secondary/30 bg-navbar text-espresso"
        }`}
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="font-semibold">
            Storage Provider: {storageSummary.provider}
          </p>
          <p className="mt-0.5 text-secondary">{storageSummary.note}</p>
        </div>
      </div>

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

      <form onSubmit={uploadDoc} className="grid gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Category
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{formatEnumLabel(c)}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-5">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            {replacesId ? "Upload Replacement File" : "Select Document (max 10 MB)"}
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.webp"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
          />
        </div>
        <div className="flex gap-2 md:col-span-3">
          <button disabled={busy || !file} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            Upload
          </button>
          {replacesId && (
            <button type="button" onClick={() => setReplacesId(null)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
              Cancel
            </button>
          )}
        </div>
      </form>

      {documents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No documents uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((d) => (
            <article key={d.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <h3 className="font-semibold text-espresso">{d.originalName}</h3>
                    <p className="mt-0.5 text-xs text-secondary">
                      {formatEnumLabel(d.category)} · {(d.sizeBytes / 1024).toFixed(1)} KB · {d.storageProvider} · {formatDate(d.createdAt)}
                      {isAdmin ? ` · Owner: ${d.ownerName}` : ""}
                    </p>
                  </div>
                </div>
                <StatusBadge status={d.verificationStatus} />
              </div>

              {d.reviewNote && (
                <p className="mt-2 rounded-lg border border-primary/20 bg-navbar p-2.5 text-xs text-espresso">
                  <span className="font-semibold text-primary">Review Note:</span> {d.reviewNote}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={`/api/documents/${d.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-primary hover:bg-soft-beige"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={() => setReplacesId(d.id)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige"
                  >
                    Replace
                  </button>
                )}
                {isAdmin && (
                  <>
                    <input
                      value={reviewNotes[d.id] ?? d.reviewNote ?? ""}
                      onChange={(e) => setReviewNotes((p) => ({ ...p, [d.id]: e.target.value }))}
                      placeholder="Review note..."
                      className="min-w-[180px] flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                    />
                    <button type="button" onClick={() => void reviewDoc(d.id, "VERIFIED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Verify</button>
                    <button type="button" onClick={() => void reviewDoc(d.id, "REJECTED")} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1.5 text-xs font-semibold text-[#6B271D]">Reject</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
