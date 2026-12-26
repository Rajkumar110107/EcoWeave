import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminAmbassadorReportsClient } from "@/components/admin/admin-ambassador-reports-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ambassador Reports & Recognition — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/ambassador-reports");
  const [reports, ambassadors] = await Promise.all([
    prisma.ambassadorReport.findMany({
      include: {
        campaign: { select: { title: true } },
        ambassador: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { key: "AMBASSADOR" } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Campus Leadership"
        title="Ambassador Reports & Certificates"
        description="Review outreach reports, request revisions, record approved achievements, and issue verifiable certificates."
      />
      <AdminAmbassadorReportsClient
        reports={reports.map((r) => ({
          id: r.id,
          campaignTitle: r.campaign.title,
          ambassadorName: r.ambassador.name ?? r.ambassador.email,
          ambassadorEmail: r.ambassador.email,
          summary: r.summary,
          eventsOrganized: r.eventsOrganized,
          participantsCount: r.participantsCount,
          status: r.status,
          adminNote: r.adminNote,
          evidenceFileId: r.evidenceFileId,
          createdAt: r.createdAt.toISOString(),
        }))}
        ambassadors={ambassadors.map((a) => ({ id: a.id, name: a.name ?? a.email, email: a.email }))}
      />
    </AdminShell>
  );
}

export default function AdminAmbassadorReportsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading reports...</div>}>
      <Content />
    </Suspense>
  );
}
