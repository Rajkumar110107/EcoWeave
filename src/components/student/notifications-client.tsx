"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCheck, Loader2 } from "lucide-react";
import {
  formatDate,
  formatEnumLabel,
  sanitizeInternalHref,
} from "@/lib/student-helpers";

type NotificationDTO = {
  id: string;
  category: string;
  title: string;
  message: string;
  linkHref: string | null;
  isRead: boolean;
  createdAt: string;
};

export function NotificationsClient({
  notifications,
}: {
  notifications: NotificationDTO[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (payload: { id?: string; markAll?: boolean }) => {
    setBusy(true);
    try {
      await fetch("/api/student/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={() => markRead({ markAll: true })}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCheck className="h-3.5 w-3.5 text-primary" />
            )}
            <span>Mark all as read ({unreadCount})</span>
          </button>
        </div>
      )}

      <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {notifications.map((note) => (
          <article
            key={note.id}
            className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-start sm:p-6 ${
              !note.isRead ? "bg-soft-beige/40" : ""
            }`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {!note.isRead && (
                  <span className="h-2 w-2 rounded-full bg-primary" />
                )}
                <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-secondary">
                  {formatEnumLabel(note.category)}
                </span>
                <span className="text-[0.72rem] text-secondary">
                  {formatDate(note.createdAt)}
                </span>
              </div>
              <h2 className="mt-2 font-serif text-[1.35rem] font-semibold text-espresso">
                {note.title}
              </h2>
              <p className="mt-1 text-sm text-secondary">{note.message}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {note.linkHref && (
                <Link
                  href={sanitizeInternalHref(note.linkHref)}
                  className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige"
                >
                  Open
                </Link>
              )}
              {!note.isRead && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => markRead({ id: note.id })}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-60"
                >
                  Mark Read
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
