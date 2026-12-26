"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Save } from "lucide-react";

export function SettingsClient({
  initialEmailNotifications,
  initialDeadlineReminders,
  emailVerified,
  email,
}: {
  initialEmailNotifications: boolean;
  initialDeadlineReminders: boolean;
  emailVerified: boolean;
  email: string;
}) {
  const [emailNotifications, setEmailNotifications] = useState(
    initialEmailNotifications
  );
  const [deadlineReminders, setDeadlineReminders] = useState(
    initialDeadlineReminders
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailNotifications, deadlineReminders }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      setMsg(res.ok ? body.message ?? "Saved." : body.error ?? "Failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-border bg-surface p-7"
      >
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
          Notification Preferences
        </h2>

        {msg && (
          <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-soft-beige px-3.5 py-2.5 text-xs text-espresso">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            <span>{msg}</span>
          </div>
        )}

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border bg-background p-4">
          <div>
            <p className="text-sm font-semibold text-espresso">
              Email Notifications
            </p>
            <p className="mt-0.5 text-xs text-secondary">
              Receive updates on application decisions, mentor feedback, and certificate issuance.
            </p>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#5E442F]"
          />
        </label>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border bg-background p-4">
          <div>
            <p className="text-sm font-semibold text-espresso">
              Deadline Reminders
            </p>
            <p className="mt-0.5 text-xs text-secondary">
              Stay informed ahead of upcoming project milestones and assignment due dates.
            </p>
          </div>
          <input
            type="checkbox"
            checked={deadlineReminders}
            onChange={(e) => setDeadlineReminders(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#5E442F]"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>Save Preferences</span>
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-surface p-7">
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
          Account Security
        </h2>
        <dl className="mt-4 divide-y divide-border/80 text-sm">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-secondary">Registered Email</dt>
            <dd className="break-all font-medium text-espresso">{email}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-secondary">Email Verification</dt>
            <dd className="font-medium text-primary">
              {emailVerified ? "Verified" : "Pending verification"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-secondary">Role Assignment</dt>
            <dd className="font-medium text-espresso">Student (Server-locked)</dd>
          </div>
        </dl>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
        >
          Reset Account Password
        </Link>
      </div>
    </div>
  );
}
