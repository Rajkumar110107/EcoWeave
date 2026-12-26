"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { formatDate, formatEnumLabel } from "@/lib/student-helpers";

export type NotificationDTO = {
  id: string;
  category: string;
  title: string;
  message: string;
  linkHref: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationPrefDTO = {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  internshipEmails: boolean;
  courseEmails: boolean;
  researchEmails: boolean;
  ambassadorEmails: boolean;
  messageEmails: boolean;
  announcementEmails: boolean;
};

const CATEGORIES = [
  "ALL",
  "APPLICATION_UPDATE",
  "INTERNSHIP_SELECTION",
  "PROJECT_ASSIGNMENT",
  "MENTOR_FEEDBACK",
  "COURSE_UPDATE",
  "PAYMENT_CONFIRMATION",
  "ASSESSMENT_RESULT",
  "CERTIFICATE_ISSUANCE",
  "NEW_MESSAGE",
  "ANNOUNCEMENT",
  "RESEARCH_UPDATE",
  "AMBASSADOR_UPDATE",
  "ACCOUNT_UPDATE",
  "GENERAL",
];

export function NotificationsClient({
  initialItems,
  initialUnread,
  initialPreferences,
}: {
  initialItems: NotificationDTO[];
  initialUnread: number;
  initialPreferences: NotificationPrefDTO;
}) {
  const [items, setItems] = useState(initialItems);
  const [unreadCount, setUnreadCount] = useState(initialUnread);
  const [category, setCategory] = useState("ALL");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [prefs, setPrefs] = useState(initialPreferences);
  const [showPrefs, setShowPrefs] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setRefreshing(true);
    try {
      const qs = new URLSearchParams();
      if (category !== "ALL") qs.set("category", category);
      if (unreadOnly) qs.set("unread", "true");
      const res = await fetch(`/api/notifications?${qs.toString()}`);
      if (!res.ok) return;
      const body = (await res.json()) as {
        items: NotificationDTO[];
        unreadCount: number;
      };
      setItems(body.items);
      setUnreadCount(body.unreadCount);
    } finally {
      setRefreshing(false);
    }
  }, [category, unreadOnly]);

  // Lightweight visibility-aware polling (every 45s only when tab is visible)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadNotifications();
      }
    }, 45_000);
    return () => window.clearInterval(id);
  }, [loadNotifications]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (category !== "ALL") qs.set("category", category);
    if (unreadOnly) qs.set("unread", "true");
    fetch(`/api/notifications?${qs.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { items: NotificationDTO[]; unreadCount: number } | null) => {
        if (!active || !body) return;
        setItems(body.items);
        setUnreadCount(body.unreadCount);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category, unreadOnly]);

  const markRead = async (id: string) => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
  };

  const markAllRead = async () => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      setMsg("All notifications marked as read.");
    }
  };

  const removeItem = async (id: string) => {
    const target = items.find((n) => n.id === id);
    const res = await fetch(`/api/notifications/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((n) => n.id !== id));
      if (target && !target.isRead) setUnreadCount((c) => Math.max(0, c - 1));
    }
  };

  const savePrefs = async () => {
    const res = await fetch("/api/notifications/preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(body.message ?? body.error ?? "Saved.");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-champagne/70 px-3 py-1 text-xs font-semibold text-espresso">
            <Bell className="h-3.5 w-3.5 text-primary" />
            {unreadCount} unread
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-espresso"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "ALL" ? "All Categories" : formatEnumLabel(c)}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-xs text-secondary">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
            />
            Unread only
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadNotifications()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => void markAllRead()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-espresso hover:bg-soft-beige"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
          <button
            type="button"
            onClick={() => setShowPrefs((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Preferences
          </button>
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-soft-beige px-4 py-2.5 text-xs text-espresso">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <span>{msg}</span>
        </div>
      )}

      {showPrefs && (
        <section className="rounded-2xl border border-border bg-navbar p-6">
          <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
            Notification Preferences
          </h2>
          <p className="mt-1 text-xs text-secondary">
            Security emails (email verification and password resets) are always sent when triggered.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {([
              ["inAppEnabled", "In-app notifications"],
              ["emailEnabled", "Email notifications (master)"],
              ["internshipEmails", "Internship updates"],
              ["courseEmails", "Course & payment emails"],
              ["researchEmails", "Research updates"],
              ["ambassadorEmails", "Ambassador updates"],
              ["messageEmails", "Direct message alerts"],
              ["announcementEmails", "Platform announcements"],
            ] as Array<[keyof NotificationPrefDTO, string]>).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs text-espresso">
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void savePrefs()}
            className="mt-4 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface hover:bg-espresso"
          >
            Save Preferences
          </button>
        </section>
      )}

      <p className="text-[0.72rem] text-secondary">
        Delivery mode: visibility-aware polling (refreshes every 45 seconds when active; no WebSocket server required).
      </p>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          No notifications match this filter.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <article
              key={n.id}
              className={`rounded-2xl border p-5 transition-colors ${
                n.isRead
                  ? "border-border bg-surface"
                  : "border-primary/35 bg-navbar"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                    {formatEnumLabel(n.category)} · {formatDate(n.createdAt)}
                  </p>
                  <h3 className="mt-1 font-serif text-[1.22rem] font-semibold text-espresso">
                    {n.title}
                  </h3>
                  <p className="mt-1 text-sm text-secondary">{n.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {n.linkHref && n.linkHref.startsWith("/") && (
                    <Link
                      href={n.linkHref}
                      className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-primary hover:bg-soft-beige"
                    >
                      Open
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => void markRead(n.id)}
                      className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void removeItem(n.id)}
                    aria-label="Delete notification"
                    className="rounded-lg border border-border bg-background p-1.5 text-secondary hover:text-[#7D2E22]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
