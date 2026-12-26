"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type AppRow = {
  id: string;
  internshipTitle: string;
  domain: string;
  status: string;
  decisionNote: string | null;
  submittedAt: string;
  resumeFileId: string | null;
};

export function ApplicationsTable({ rows }: { rows: AppRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleWithdraw = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/student/applications/${id}/withdraw`, {
        method: "POST",
      });
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? "Unable to withdraw application.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while withdrawing application.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      {error && (
        <div className="mb-4 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-2.5 text-xs text-[#6B271D]">
          {error}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
              <th className="py-3 pr-4">Internship</th>
              <th className="py-3 pr-4">Domain</th>
              <th className="py-3 pr-4">Submitted</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Decision Note</th>
              <th className="py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((row) => {
              const canWithdraw =
                row.status === "SUBMITTED" ||
                row.status === "UNDER_REVIEW" ||
                row.status === "SHORTLISTED";
              return (
                <tr key={row.id}>
                  <td className="py-4 pr-4 font-medium text-espresso">
                    {row.internshipTitle}
                    {row.resumeFileId && (
                      <a
                        href={`/api/student/files/${row.resumeFileId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block text-[0.72rem] font-normal text-primary hover:underline"
                      >
                        View attached document
                      </a>
                    )}
                  </td>
                  <td className="py-4 pr-4 text-xs text-secondary">{row.domain}</td>
                  <td className="py-4 pr-4 text-xs text-secondary">
                    {formatDate(row.submittedAt)}
                  </td>
                  <td className="py-4 pr-4">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="py-4 pr-4 text-xs text-secondary">
                    {row.decisionNote ?? "Pending review"}
                  </td>
                  <td className="py-4 text-right">
                    {canWithdraw ? (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(row.id)}
                        disabled={busyId === row.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE] disabled:opacity-60"
                      >
                        {busyId === row.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        <span>Withdraw</span>
                      </button>
                    ) : (
                      <span className="text-xs text-secondary/70">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
