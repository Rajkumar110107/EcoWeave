import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminAmbassadorActivitiesClient } from "@/components/admin/admin-ambassador-activities-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ambassador Activities — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/ambassador-activities");
  const [tasks, ambassadors, campaigns] = await Promise.all([
    prisma.ambassadorTask.findMany({
      include: { ambassador: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { key: "AMBASSADOR" } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
    prisma.ambassadorCampaign.findMany({
      select: { id: true, title: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Campus Leadership"
        title="Ambassador Activities & Tasks"
        description="Assign activities, specify deliverables and deadlines, review submitted evidence, and provide feedback."
      />
      <AdminAmbassadorActivitiesClient
        tasks={tasks.map((t) => ({
          id: t.id,
          title: t.title,
          instructions: t.instructions,
          ambassadorName: t.ambassador ? (t.ambassador.name ?? t.ambassador.email) : null,
          dueDate: t.dueDate ? t.dueDate.toISOString() : null,
          status: t.status,
          submissionNote: t.submissionNote,
          evidenceFileId: t.evidenceFileId,
          adminFeedback: t.adminFeedback,
        }))}
        ambassadors={ambassadors.map((a) => ({ id: a.id, name: a.name ?? a.email, email: a.email }))}
        campaigns={campaigns}
      />
    </AdminShell>
  );
}

export default function AdminAmbassadorActivitiesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading tasks...</div>}>
      <Content />
    </Suspense>
  );
}
