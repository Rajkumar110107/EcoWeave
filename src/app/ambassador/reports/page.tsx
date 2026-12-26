import { Suspense } from "react";
import type { Metadata } from "next";
import { AmbassadorReportsClient } from "@/components/ambassador/ambassador-reports-client";
import { AmbassadorShell } from "@/components/ambassador/ambassador-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Outreach Reports — Ambassador Portal",
};

async function ReportsContent() {
  const user = await requireRole(["AMBASSADOR"], "/ambassador/reports");

  const [campaigns, reports] = await Promise.all([
    prisma.ambassadorCampaign.findMany({
      where: { status: "ACTIVE" },
      select: { id: true, title: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.ambassadorReport.findMany({
      where: { ambassadorId: user.id },
      include: { campaign: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <AmbassadorShell name={user.name ?? "Ambassador"} email={user.email}>
      <StudentPageHeader
        eyebrow="Performance & Outreach"
        title="Ambassador Reports"
        description="Submit verified summaries of campus events, outreach activities, and engagement outcomes."
      />
      <AmbassadorReportsClient
        campaigns={campaigns}
        reports={reports.map((r) => ({
          id: r.id,
          campaignTitle: r.campaign.title,
          summary: r.summary,
          eventsOrganized: r.eventsOrganized,
          participantsCount: r.participantsCount,
          status: r.status,
          adminNote: r.adminNote,
          evidenceFileId: r.evidenceFileId,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </AmbassadorShell>
  );
}

export default function AmbassadorReportsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading reports...</div>}>
      <ReportsContent />
    </Suspense>
  );
}
