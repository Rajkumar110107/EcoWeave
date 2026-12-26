import { Suspense } from "react";
import type { Metadata } from "next";
import { Mail, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/ims/admin-shell";
import { StatusBadge, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { isEmailProviderConfigured } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Email Delivery Logs — EcoWeave Admin",
};

async function EmailLogsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/email-logs");
  const configured = isEmailProviderConfigured();

  const logs = await prisma.emailLog.findMany({
    select: {
      id: true,
      recipientEmail: true,
      emailType: true,
      subject: true,
      status: true,
      attempts: true,
      errorMessage: true,
      sentAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Email Automation"
        title="Email Delivery Logs"
        description="Monitor transactional email delivery status, timestamps, and failure reasons without exposing message body contents or API keys."
      />

      <div
        className={`mb-6 flex items-start gap-3 rounded-2xl border p-4 text-xs ${
          configured
            ? "border-primary/25 bg-soft-beige text-espresso"
            : "border-secondary/30 bg-navbar text-espresso"
        }`}
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="font-semibold">
            Email Provider (Resend): {configured ? "Configured" : "Not Configured"}
          </p>
          <p className="mt-0.5 text-secondary">
            {configured
              ? "Server-side RESEND_API_KEY and EMAIL_FROM are set. Delivery statuses reflect real HTTP responses from Resend."
              : "Set RESEND_API_KEY and EMAIL_FROM in your environment to enable live transactional emails. Until then, entries are honestly logged as NOT_CONFIGURED."}
          </p>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-secondary">
          <Mail className="mx-auto mb-2 h-6 w-6 text-primary/70" />
          No transactional email logs recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">
              <tr>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Failure Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-background/60">
                  <td className="px-4 py-3 font-medium text-espresso">{l.recipientEmail}</td>
                  <td className="px-4 py-3 text-secondary">{l.emailType}</td>
                  <td className="px-4 py-3 text-espresso">{l.subject}</td>
                  <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                  <td className="px-4 py-3 text-secondary">{formatDate(l.sentAt ?? l.createdAt)}</td>
                  <td className="max-w-[260px] truncate px-4 py-3 text-[#7D2E22]">{l.errorMessage ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminEmailLogsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading email logs...</div>}>
      <EmailLogsContent />
    </Suspense>
  );
}
