import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle, Bell, Mail, Megaphone } from "lucide-react";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { isEmailProviderConfigured } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Notification Admin — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/notifications");
  const [totalNotifications, unreadCount, sentEmails, failedEmails, notConfiguredEmails] =
    await Promise.all([
      prisma.notification.count(),
      prisma.notification.count({ where: { isRead: false } }),
      prisma.emailLog.count({ where: { status: "SENT" } }),
      prisma.emailLog.count({ where: { status: "FAILED" } }),
      prisma.emailLog.count({ where: { status: "NOT_CONFIGURED" } }),
    ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Notification Administration"
        title="Notification & Email Overview"
        description="Monitor in-app notifications, email delivery health, and jump to announcement publishing or logs."
        actions={
          <div className="flex gap-2">
            <Link href="/admin/announcements" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
              Manage Announcements
            </Link>
            <Link href="/admin/email-logs" className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige">
              Email Logs
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total In-App Alerts", value: totalNotifications, icon: Bell },
          { label: "Unread Alerts", value: unreadCount, icon: Megaphone },
          { label: "Emails Sent", value: sentEmails, icon: Mail },
          { label: "Failed / Unconfigured", value: failedEmails + notConfiguredEmails, icon: AlertCircle },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>{card.label}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-3 font-serif text-3xl font-semibold text-espresso">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-navbar p-6 text-sm text-secondary">
        <p className="font-semibold text-espresso">
          Transactional Email Provider Status: {isEmailProviderConfigured() ? "Connected (Resend)" : "Not Configured"}
        </p>
        <p className="mt-1">
          {isEmailProviderConfigured()
            ? "Email templates are wired to Resend with deduplication and user preference enforcement."
            : "Set RESEND_API_KEY and EMAIL_FROM in your deployment environment to start dispatching real transactional emails."}
        </p>
      </div>
    </AdminShell>
  );
}

export default function AdminNotificationsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading notification overview...</div>}>
      <Content />
    </Suspense>
  );
}
