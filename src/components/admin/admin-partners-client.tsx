"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

type PartnerDTO = {
  id: string;
  organizationName: string;
  contactPerson: string;
  email: string;
  phoneNumber: string;
  organizationType: string;
  website: string;
  approvalStatus: string;
  isVerifiedAccount: boolean;
};

export function AdminPartnersClient({ partners }: { partners: PartnerDTO[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const decide = async (
    id: string,
    approvalStatus: "APPROVED" | "REJECTED",
    isVerifiedAccount: boolean
  ) => {
    setBusyId(id);
    setMsg(null);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus, isVerifiedAccount }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? body.message ?? "Updated." : body.error ?? "Failed.");
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-sm text-espresso">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {partners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No industry partner registration requests yet.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {partners.map((p) => (
            <article key={p.id} className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
                    {p.organizationName || p.contactPerson}
                  </h2>
                  <p className="text-xs text-secondary">{p.organizationType || "Organization"}</p>
                </div>
                <StatusBadge status={p.approvalStatus} />
              </div>

              <dl className="mt-4 space-y-1.5 text-xs text-secondary">
                <p><strong className="text-espresso">Contact Person:</strong> {p.contactPerson}</p>
                <p><strong className="text-espresso">Official Email:</strong> {p.email}</p>
                <p><strong className="text-espresso">Phone:</strong> {p.phoneNumber || "—"}</p>
                {p.website && (
                  <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 pt-1 font-semibold text-primary hover:underline">
                    <span>{p.website}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </dl>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => decide(p.id, "APPROVED", true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  {busyId === p.id && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Verify &amp; Approve</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => decide(p.id, "REJECTED", false)}
                  className="rounded-lg border border-border bg-background px-4 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
