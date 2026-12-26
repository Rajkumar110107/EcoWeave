"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type AppDTO = {
  id: string;
  studentName: string;
  studentEmail: string;
  college: string;
  department: string;
  academicYear: string;
  motivation: string;
  assignedRegion: string;
  responsibilities: string;
  status: string;
};

type CampaignDTO = {
  id: string;
  title: string;
  description: string;
  region: string | null;
  dueDate: string | null;
  status: string;
  reportsCount: number;
};

export function AdminAmbassadorsClient({
  applications,
  campaigns,
}: {
  applications: AppDTO[];
  campaigns: CampaignDTO[];
}) {
  const router = useRouter();
  const [regions, setRegions] = useState<Record<string, string>>(() =>
    Object.fromEntries(applications.map((a) => [a.id, a.assignedRegion]))
  );
  const [resp, setResp] = useState<Record<string, string>>(() =>
    Object.fromEntries(applications.map((a) => [a.id, a.responsibilities]))
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  // Campaign form
  const [cTitle, setCTitle] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cRegion, setCRegion] = useState("");
  const [cDue, setCDue] = useState("");
  const [creating, setCreating] = useState(false);

  const reviewApp = async (id: string, status: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    setMsg(null);
    const res = await fetch(`/api/admin/ambassadors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        assignedRegion: regions[id] ?? "",
        responsibilities: resp[id] ?? "",
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Updated." : body.error ?? "Failed.");
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  const createCampaign = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMsg(null);
    const res = await fetch("/api/admin/ambassadors/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: cTitle, description: cDesc, region: cRegion, dueDate: cDue }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Created." : body.error ?? "Failed.");
    if (res.ok) {
      setCTitle("");
      setCDesc("");
      setCRegion("");
      setCDue("");
      router.refresh();
    }
    setCreating(false);
  };

  return (
    <div className="space-y-8">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {/* Ambassador Applications */}
      <section className="space-y-4">
        <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">
          Ambassador Applications
        </h2>
        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No ambassador applications submitted yet.
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {applications.map((a) => (
              <article key={a.id} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-[1.45rem] font-semibold text-espresso">{a.studentName}</h3>
                    <p className="text-xs text-secondary">{a.college} &middot; {a.department} ({a.academicYear})</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-xs leading-relaxed text-secondary">{a.motivation}</p>
                <div className="grid gap-3">
                  <input
                    value={regions[a.id] ?? ""}
                    onChange={(e) => setRegions((prev) => ({ ...prev, [a.id]: e.target.value }))}
                    placeholder="Assign institution / region"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso"
                  />
                  <input
                    value={resp[a.id] ?? ""}
                    onChange={(e) => setResp((prev) => ({ ...prev, [a.id]: e.target.value }))}
                    placeholder="Set responsibilities"
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === a.id}
                    onClick={() => reviewApp(a.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    {busyId === a.id && <Loader2 className="h-3 w-3 animate-spin" />}
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === a.id}
                    onClick={() => reviewApp(a.id, "REJECTED")}
                    className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Campaigns */}
      <section className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={createCampaign} className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-serif text-[1.45rem] font-semibold text-espresso">
            <Plus className="h-4 w-4 text-primary" />
            Create Campaign
          </h2>
          <input required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Campaign title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <textarea required rows={3} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Campaign objectives & outreach activities..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={cRegion} onChange={(e) => setCRegion(e.target.value)} placeholder="Region (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
            <input type="date" value={cDue} onChange={(e) => setCDue(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
          </div>
          <button type="submit" disabled={creating} className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
            Create Campaign
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">Active Campaigns</h2>
          {campaigns.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-secondary">
              No ambassador campaigns created yet.
            </div>
          ) : (
            campaigns.map((c) => (
              <article key={c.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-espresso">{c.title}</h3>
                    <p className="text-xs text-secondary">
                      {c.region ?? "All Regions"} &middot; Due: {formatDate(c.dueDate)} &middot; {c.reportsCount} report(s)
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-2 text-xs text-secondary">{c.description}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
