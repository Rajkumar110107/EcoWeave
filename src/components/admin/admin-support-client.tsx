"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type TicketDTO = {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  response: string | null;
  internalNote: string | null;
  requesterName: string;
  requesterEmail: string;
  assignedToId: string | null;
  createdAt: string;
};

type StaffOption = { id: string; name: string };

export function AdminSupportClient({
  tickets,
  staff,
}: {
  tickets: TicketDTO[];
  staff: StaffOption[];
}) {
  const router = useRouter();
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [internalFlag, setInternalFlag] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const updateTicket = async (
    id: string,
    payload: { status?: string; assignedToId?: string; response?: string; isInternal?: boolean }
  ) => {
    const res = await fetch(`/api/admin/support/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setMsg(data.message ?? data.error ?? "Updated.");
    if (res.ok) {
      setReplyMap((p) => ({ ...p, [id]: "" }));
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-2.5 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No support tickets have been opened yet.
        </div>
      ) : (
        tickets.map((t) => (
          <article key={t.id} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                  {t.category} · {formatDate(t.createdAt)} · {t.requesterName} ({t.requesterEmail})
                </p>
                <h3 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">
                  {t.subject}
                </h3>
              </div>
              <StatusBadge status={t.status} />
            </div>

            <p className="mt-2.5 text-sm text-secondary">{t.message}</p>

            {t.response && (
              <p className="mt-3 rounded-lg border border-primary/20 bg-soft-beige p-3 text-xs text-espresso">
                <span className="font-semibold text-primary">Last Response:</span> {t.response}
              </p>
            )}

            <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
              <select
                value={t.assignedToId ?? ""}
                onChange={(e) => void updateTicket(t.id, { assignedToId: e.target.value })}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
              >
                <option value="">Unassigned</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <select
                value={t.status}
                onChange={(e) => void updateTicket(t.id, { status: e.target.value })}
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            <div className="mt-3 space-y-2">
              <textarea
                rows={2}
                value={replyMap[t.id] ?? ""}
                onChange={(e) => setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))}
                placeholder="Write a reply or internal support note..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs text-secondary">
                  <input
                    type="checkbox"
                    checked={Boolean(internalFlag[t.id])}
                    onChange={(e) => setInternalFlag((p) => ({ ...p, [t.id]: e.target.checked }))}
                  />
                  Internal note (hidden from user)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    void updateTicket(t.id, {
                      response: replyMap[t.id] ?? "",
                      isInternal: Boolean(internalFlag[t.id]),
                    })
                  }
                  className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  Send Update
                </button>
              </div>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
