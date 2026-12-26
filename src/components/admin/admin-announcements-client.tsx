"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Megaphone, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { ROLE_KEYS, type RoleKey } from "@/lib/auth-shared";
import { formatDate } from "@/lib/student-helpers";

type AnnouncementDTO = {
  id: string;
  title: string;
  body: string;
  targetRoles: string[];
  status: string;
  scheduledFor: string | null;
  publishedAt: string | null;
  createdAt: string;
};

export function AdminAnnouncementsClient({
  announcements,
}: {
  announcements: AnnouncementDTO[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetRoles, setTargetRoles] = useState<RoleKey[]>([]);
  const [status, setStatus] = useState<"DRAFT" | "SCHEDULED" | "PUBLISHED">("PUBLISHED");
  const [scheduledFor, setScheduledFor] = useState("");
  const [sendEmails, setSendEmails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const toggleRole = (r: RoleKey) => {
    setTargetRoles((prev) =>
      prev.includes(r) ? prev.filter((item) => item !== r) : [...prev, r]
    );
  };

  const createAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          targetRoles,
          status,
          scheduledFor,
          sendEmails,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      setMsg(data.message ?? data.error ?? "Saved.");
      if (res.ok) {
        setTitle("");
        setBody("");
        setTargetRoles([]);
        setScheduledFor("");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = async (id: string, next: "PUBLISHED" | "ARCHIVED") => {
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) router.refresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/admin/announcements/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={createAnnouncement} className="space-y-3.5 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-primary" />
          <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
            Create Announcement
          </h2>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3 py-2 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>{msg}</span>
          </div>
        )}

        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Announcement content..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
            Target Roles (leave empty for everyone)
          </p>
          <div className="flex flex-wrap gap-2">
            {ROLE_KEYS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => toggleRole(r)}
                className={`rounded-full border px-3 py-1 text-[0.7rem] font-semibold ${
                  targetRoles.includes(r)
                    ? "border-primary bg-primary text-surface"
                    : "border-border bg-background text-espresso"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <option value="PUBLISHED">Publish Now</option>
            <option value="DRAFT">Save Draft</option>
            <option value="SCHEDULED">Schedule (metadata)</option>
          </select>
          {status === "SCHEDULED" && (
            <input type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-espresso">
          <input type="checkbox" checked={sendEmails} onChange={(e) => setSendEmails(e.target.checked)} />
          Also queue transactional emails (requires RESEND_API_KEY)
        </label>

        <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save Announcement
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
          Announcements ({announcements.length})
        </h2>
        {announcements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No announcements created yet.
          </div>
        ) : (
          announcements.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {a.targetRoles.length > 0 ? a.targetRoles.join(", ") : "ALL USERS"} · {formatDate(a.publishedAt ?? a.createdAt)}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.3rem] font-semibold text-espresso">{a.title}</h3>
                </div>
                <StatusBadge status={a.status} />
              </div>
              <p className="mt-2 text-sm text-secondary">{a.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {a.status !== "PUBLISHED" && (
                  <button type="button" onClick={() => void updateStatus(a.id, "PUBLISHED")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Publish</button>
                )}
                {a.status !== "ARCHIVED" && (
                  <button type="button" onClick={() => void updateStatus(a.id, "ARCHIVED")} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso">Archive</button>
                )}
                <button type="button" onClick={() => void remove(a.id)} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[#8E3B2E]/25 bg-[#FDF1EE] px-3 py-1.5 text-xs text-[#7D2E22]">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
