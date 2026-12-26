"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Megaphone } from "lucide-react";
import { formatDate } from "@/lib/student-helpers";

type AnnouncementDTO = {
  id: string;
  internshipTitle: string;
  title: string;
  body: string;
  createdAt: string;
};

export function MentorAnnouncementsClient({
  internships,
  announcements,
}: {
  internships: Array<{ id: string; title: string }>;
  announcements: AnnouncementDTO[];
}) {
  const router = useRouter();
  const [internshipId, setInternshipId] = useState(internships[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handlePost = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/mentor/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internshipId, title, body }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? data.message ?? "Posted." : data.error ?? "Failed.");
    if (res.ok) {
      setTitle("");
      setBody("");
      router.refresh();
    }
    setBusy(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={handlePost} className="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-primary" />
          <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Post Announcement
          </h2>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3.5 py-2.5 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{msg}</span>
          </div>
        )}

        <select value={internshipId} onChange={(e) => setInternshipId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-espresso">
          {internships.map((i) => (
            <option key={i.id} value={i.id}>{i.title}</option>
          ))}
        </select>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share schedule updates, review reminders, or guidance..." className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso" />
        <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Publish Announcement</span>
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
          Recent Announcements
        </h2>
        {announcements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
            No announcements posted yet.
          </div>
        ) : (
          announcements.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-surface p-6">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                {a.internshipTitle} &middot; {formatDate(a.createdAt)}
              </p>
              <h3 className="mt-1 font-serif text-[1.4rem] font-semibold text-espresso">
                {a.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">{a.body}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
