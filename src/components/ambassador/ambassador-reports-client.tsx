"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type CampaignOption = { id: string; title: string };
type ReportDTO = {
  id: string;
  campaignTitle: string;
  summary: string;
  eventsOrganized: string | null;
  participantsCount: number;
  status: string;
  adminNote: string | null;
  evidenceFileId: string | null;
  createdAt: string;
};

export function AmbassadorReportsClient({
  campaigns,
  reports,
}: {
  campaigns: CampaignOption[];
  reports: ReportDTO[];
}) {
  const router = useRouter();
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id ?? "");
  const [summary, setSummary] = useState("");
  const [eventsOrganized, setEventsOrganized] = useState("");
  const [outreachDetails, setOutreachDetails] = useState("");
  const [campaignResults, setCampaignResults] = useState("");
  const [participantsCount, setParticipantsCount] = useState("0");
  const [evidenceFileId, setEvidenceFileId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("purpose", "ambassador_report");
      const res = await fetch("/api/ambassador/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { file?: { id: string; originalName: string }; error?: string };
      if (res.ok && body.file) {
        setEvidenceFileId(body.file.id);
        setMsg(`Uploaded ${body.file.originalName}`);
      } else {
        setMsg(body.error ?? "Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const submitReport = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/ambassador/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId,
          summary,
          eventsOrganized,
          outreachDetails,
          campaignResults,
          participantsCount: Number(participantsCount || 0),
          evidenceFileId,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Submitted.");
      if (res.ok) {
        setSummary("");
        setEventsOrganized("");
        setOutreachDetails("");
        setCampaignResults("");
        setParticipantsCount("0");
        setEvidenceFileId("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={submitReport} className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Submit Outreach Report</h2>
        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3 py-2 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>{msg}</span>
          </div>
        )}
        {campaigns.length === 0 ? (
          <p className="text-xs text-secondary">No active campaigns are open for reporting yet.</p>
        ) : (
          <>
            <select required value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <textarea required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Activity summary" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input value={eventsOrganized} onChange={(e) => setEventsOrganized(e.target.value)} placeholder="Events organized (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea rows={2} value={outreachDetails} onChange={(e) => setOutreachDetails(e.target.value)} placeholder="Outreach & engagement details (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <textarea rows={2} value={campaignResults} onChange={(e) => setCampaignResults(e.target.value)} placeholder="Documented campaign results (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input type="number" min={0} value={participantsCount} onChange={(e) => setParticipantsCount(e.target.value)} placeholder="Verified participants count" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 py-2 text-xs text-secondary">
              <Upload className="h-4 w-4 text-primary" />
              <span>{uploading ? "Uploading..." : evidenceFileId ? "Evidence attached" : "Attach supporting evidence (optional)"}</span>
              <input type="file" accept=".pdf,.docx,.txt,.png,.jpg" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] ?? null)} />
            </label>
            <button disabled={busy || uploading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Submit Report
            </button>
          </>
        )}
      </form>

      <div className="space-y-3 lg:col-span-7">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Submitted Reports</h2>
        {reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            You have not submitted any outreach reports yet.
          </div>
        ) : (
          reports.map((r) => (
            <article key={r.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {r.campaignTitle} · {formatDate(r.createdAt)} · {r.participantsCount} participants
                  </p>
                  {r.eventsOrganized && <p className="mt-1 text-xs font-semibold text-espresso">{r.eventsOrganized}</p>}
                </div>
                <StatusBadge status={r.status} />
              </div>
              <p className="mt-2 text-sm text-secondary">{r.summary}</p>
              {r.evidenceFileId && (
                <a href={`/api/student/files/${r.evidenceFileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  <FileText className="h-3.5 w-3.5" /> Evidence Attachment
                </a>
              )}
              {r.adminNote && (
                <p className="mt-3 rounded-lg border border-primary/20 bg-navbar p-3 text-xs text-espresso">
                  <span className="font-semibold text-primary">Admin Note:</span> {r.adminNote}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
