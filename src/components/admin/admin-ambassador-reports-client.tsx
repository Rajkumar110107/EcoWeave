"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, FileText, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type ReportDTO = {
  id: string;
  campaignTitle: string;
  ambassadorName: string;
  ambassadorEmail: string;
  summary: string;
  eventsOrganized: string | null;
  participantsCount: number;
  status: string;
  adminNote: string | null;
  evidenceFileId: string | null;
  createdAt: string;
};

type AmbassadorOption = { id: string; name: string; email: string };

export function AdminAmbassadorReportsClient({
  reports,
  ambassadors,
}: {
  reports: ReportDTO[];
  ambassadors: AmbassadorOption[];
}) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  // Achievement / certificate form
  const [ambId, setAmbId] = useState(ambassadors[0]?.id ?? "");
  const [achTitle, setAchTitle] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [issueCert, setIssueCert] = useState(false);
  const [busy, setBusy] = useState(false);

  const reviewReport = async (id: string, status: "APPROVED" | "REVISION_REQUESTED" | "REVIEWED") => {
    const res = await fetch(`/api/admin/ambassadors/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNote: notes[id] ?? "" }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(body.message ?? body.error ?? "Updated.");
    if (res.ok) router.refresh();
  };

  const awardAchievement = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/ambassador-achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ambassadorId: ambId,
          title: achTitle,
          description: achDesc,
          issueCertificate: issueCert,
        }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(body.message ?? body.error ?? "Saved.");
      if (res.ok) {
        setAchTitle("");
        setAchDesc("");
        setIssueCert(false);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Submitted Reports ({reports.length})
          </h2>
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
              No outreach reports submitted yet.
            </div>
          ) : (
            reports.map((r) => (
              <article key={r.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                      {r.campaignTitle} · {formatDate(r.createdAt)} · {r.participantsCount} participants
                    </p>
                    <h3 className="font-serif text-[1.2rem] font-semibold text-espresso">
                      {r.ambassadorName} <span className="font-sans text-xs font-normal text-secondary">({r.ambassadorEmail})</span>
                    </h3>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-2 text-sm text-secondary">{r.summary}</p>
                {r.evidenceFileId && (
                  <a href={`/api/student/files/${r.evidenceFileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    <FileText className="h-3.5 w-3.5" /> Evidence Attachment
                  </a>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    value={notes[r.id] ?? r.adminNote ?? ""}
                    onChange={(e) => setNotes((p) => ({ ...p, [r.id]: e.target.value }))}
                    placeholder="Admin review note..."
                    className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                  />
                  <button type="button" onClick={() => reviewReport(r.id, "APPROVED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Approve</button>
                  <button type="button" onClick={() => reviewReport(r.id, "REVISION_REQUESTED")} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1.5 text-xs font-semibold text-[#6B271D]">Request Revision</button>
                </div>
              </article>
            ))
          )}
        </div>

        <form onSubmit={awardAchievement} className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-primary" />
            <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">Record Recognition / Certificate</h2>
          </div>
          {ambassadors.length === 0 ? (
            <p className="text-xs text-secondary">No ambassador accounts found yet.</p>
          ) : (
            <>
              <select required value={ambId} onChange={(e) => setAmbId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
                {ambassadors.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.email})</option>)}
              </select>
              <input required value={achTitle} onChange={(e) => setAchTitle(e.target.value)} placeholder="Achievement / Certificate Title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
              <textarea rows={3} value={achDesc} onChange={(e) => setAchDesc(e.target.value)} placeholder="Recognition description (optional)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-xs text-espresso">
                <input type="checkbox" checked={issueCert} onChange={(e) => setIssueCert(e.target.checked)} />
                Issue verifiable Ambassador Certificate (EW-AMB-...)
              </label>
              <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Record Achievement
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
