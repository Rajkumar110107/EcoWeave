"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";
import { formatDate } from "@/lib/student-helpers";

type ThreadDTO = {
  assignmentId: string;
  studentName: string;
  internshipTitle: string;
  messages: Array<{
    id: string;
    senderName: string;
    isMine: boolean;
    body: string;
    createdAt: string;
  }>;
};

export function MentorMessagesClient({ threads }: { threads: ThreadDTO[] }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(threads[0]?.assignmentId ?? "");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  const active = threads.find((t) => t.assignmentId === selectedId) ?? threads[0];

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    setBusy(true);
    const res = await fetch("/api/mentor/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId: active.assignmentId, body: draft.trim() }),
    });
    if (res.ok) {
      setDraft("");
      router.refresh();
    }
    setBusy(false);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        {threads.map((t) => (
          <button
            key={t.assignmentId}
            type="button"
            onClick={() => setSelectedId(t.assignmentId)}
            className={`w-full rounded-xl border p-4 text-left transition-colors ${
              t.assignmentId === active?.assignmentId
                ? "border-primary bg-soft-beige/80"
                : "border-border bg-surface hover:border-secondary/60"
            }`}
          >
            <p className="font-semibold text-espresso">{t.studentName}</p>
            <p className="text-xs text-secondary">{t.internshipTitle}</p>
            <p className="mt-1 text-[0.7rem] text-secondary">
              {t.messages.length} message(s)
            </p>
          </button>
        ))}
      </div>

      <div className="flex min-h-[420px] flex-col rounded-2xl border border-border bg-surface p-6 lg:col-span-8">
        <div className="border-b border-border pb-4">
          <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
            {active?.studentName}
          </h2>
          <p className="text-xs text-secondary">{active?.internshipTitle}</p>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto py-5">
          {!active || active.messages.length === 0 ? (
            <p className="py-10 text-center text-xs text-secondary">
              No messages yet. Start the conversation below.
            </p>
          ) : (
            active.messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[82%] rounded-xl px-4 py-3 text-sm ${
                  m.isMine
                    ? "ml-auto bg-primary text-surface"
                    : "border border-border bg-background text-espresso"
                }`}
              >
                <p>{m.body}</p>
                <p className={`mt-1 text-[0.66rem] ${m.isMine ? "text-champagne/90" : "text-secondary"}`}>
                  {m.senderName} &middot; {formatDate(m.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={sendMessage} className="flex gap-2 border-t border-border pt-4">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message to this assigned student..."
            className="flex-1 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-espresso"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
