"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FileText, Loader2, MessageSquarePlus, Send, Upload } from "lucide-react";
import { formatDate } from "@/lib/student-helpers";

type ContactOption = { id: string; name: string; email: string; role: string };
type ConversationSummary = {
  id: string;
  subject: string | null;
  isSupport: boolean;
  lastMessageAt: string;
  unread: boolean;
  participants: ContactOption[];
  lastMessage: { body: string; createdAt: string; senderId: string } | null;
};

type ThreadMessage = {
  id: string;
  senderId: string;
  senderName: string;
  body: string;
  fileId: string | null;
  createdAt: string;
};

export function MessagesClient({
  currentUserId,
  contacts,
  initialConversations,
}: {
  currentUserId: string;
  contacts: ContactOption[];
  initialConversations: ConversationSummary[];
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(initialConversations[0]?.id ?? "");
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [reply, setReply] = useState("");
  const [replyFileId, setReplyFileId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New conversation form
  const [showNew, setShowNew] = useState(false);
  const [recipientId, setRecipientId] = useState(contacts[0]?.id ?? "");
  const [subject, setSubject] = useState("");
  const [newBody, setNewBody] = useState("");

  const loadThread = useCallback(async (id: string) => {
    if (!id) return;
    const res = await fetch(`/api/messages/conversations/${id}`);
    if (!res.ok) return;
    const data = (await res.json()) as {
      conversation: { messages: ThreadMessage[] };
    };
    setMessages(data.conversation.messages);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unread: false } : c)));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    fetch(`/api/messages/conversations/${selectedId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { conversation?: { messages: ThreadMessage[] } } | null) => {
        if (!active || !data?.conversation) return;
        setMessages(data.conversation.messages);
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedId ? { ...c, unread: false } : c))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedId]);

  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.subject ?? "").toLowerCase().includes(q) ||
      c.participants.some((p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q))
    );
  });

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "GENERAL");
      const res = await fetch("/api/documents/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { file?: { id: string }; error?: string };
      if (res.ok && data.file) {
        setReplyFileId(data.file.id);
      } else {
        setError(data.error ?? "Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const startConversation = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/messages/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId, subject, body: newBody }),
      });
      const data = (await res.json()) as { conversationId?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not start conversation.");
        return;
      }
      setShowNew(false);
      setSubject("");
      setNewBody("");
      const listRes = await fetch("/api/messages/conversations");
      if (listRes.ok) {
        const listData = (await listRes.json()) as { conversations: ConversationSummary[] };
        setConversations(listData.conversations);
      }
      if (data.conversationId) setSelectedId(data.conversationId);
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedId || !reply.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/messages/conversations/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: reply, fileId: replyFileId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Send failed.");
        return;
      }
      setReply("");
      setReplyFileId("");
      await loadThread(selectedId);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <aside className="space-y-3 rounded-2xl border border-border bg-surface p-4 lg:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> New
          </button>
        </div>

        {showNew && (
          <form onSubmit={startConversation} className="space-y-2.5 rounded-xl border border-border bg-navbar p-3.5">
            {contacts.length === 0 ? (
              <p className="text-xs text-secondary">No authorized contacts available yet.</p>
            ) : (
              <>
                <select value={recipientId} onChange={(e) => setRecipientId(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs">
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role})
                    </option>
                  ))}
                </select>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject (optional)" className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs" />
                <textarea required rows={2} value={newBody} onChange={(e) => setNewBody(e.target.value)} placeholder="Write your message..." className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs" />
                <button disabled={busy} className="w-full rounded-lg bg-primary py-1.5 text-xs font-semibold text-surface">
                  Start Conversation
                </button>
              </>
            )}
          </form>
        )}

        <div className="space-y-1.5">
          {filtered.length === 0 ? (
            <p className="p-4 text-center text-xs text-secondary">No conversations yet.</p>
          ) : (
            filtered.map((c) => {
              const others = c.participants.filter((p) => p.id !== currentUserId);
              const label = c.subject || others.map((p) => p.name).join(", ") || "Conversation";
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    c.id === selectedId
                      ? "border-primary bg-soft-beige"
                      : "border-border bg-background hover:bg-navbar"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-espresso">{label}</span>
                    {c.unread && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </div>
                  <p className="mt-0.5 truncate text-[0.7rem] text-secondary">
                    {c.lastMessage?.body ?? "No messages yet"}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <section className="flex min-h-[440px] flex-col rounded-2xl border border-border bg-surface lg:col-span-8">
        {error && (
          <div className="m-4 rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-2 text-xs text-[#6B271D]">
            {error}
          </div>
        )}
        {!selectedId ? (
          <div className="flex flex-1 items-center justify-center p-10 text-sm text-secondary">
            Select a conversation or start a new authorized message thread.
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {messages.map((m) => {
                const mine = m.senderId === currentUserId;
                return (
                  <div
                    key={m.id}
                    className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm ${
                      mine
                        ? "ml-auto border-primary/25 bg-soft-beige text-espresso"
                        : "border-border bg-background text-espresso"
                    }`}
                  >
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-secondary">
                      {m.senderName} · {formatDate(m.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{m.body}</p>
                    {m.fileId && (
                      <a href={`/api/documents/${m.fileId}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        <FileText className="h-3.5 w-3.5" /> View Attachment
                      </a>
                    )}
                  </div>
                );
              })}
            </div>

            <form onSubmit={sendReply} className="flex flex-wrap items-center gap-2 border-t border-border p-4">
              <label className="flex cursor-pointer items-center justify-center rounded-lg border border-border bg-background p-2 text-secondary hover:text-primary" title="Attach file">
                <Upload className="h-4 w-4" />
                <input type="file" accept=".pdf,.doc,.docx,.txt,.png,.jpg,.webp" className="hidden" onChange={(e) => void handleUpload(e.target.files?.[0] ?? null)} />
              </label>
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={uploading ? "Uploading attachment..." : replyFileId ? "Attachment ready — write message..." : "Write a reply..."}
                className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-espresso"
              />
              <button disabled={busy || uploading} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
