import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminAmbassadorsClient } from "@/components/admin/admin-ambassadors-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ambassador Management — EcoWeave Admin",
};

async function AdminAmbassadorsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/ambassadors");

  const [applications, campaigns] = await Promise.all([
    prisma.ambassadorApplication.findMany({
      include: { student: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.ambassadorCampaign.findMany({
      include: { _count: { select: { reports: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Campus Leadership"
        title="Student Ambassador Management"
        description="Approve applications, assign regions and responsibilities, create outreach campaigns, and track reports."
      />
      <AdminAmbassadorsClient
        applications={applications.map((a) => ({
          id: a.id,
          studentName: a.student.name ?? a.student.email,
          studentEmail: a.student.email,
          college: a.college,
          department: a.department,
          academicYear: a.academicYear,
          motivation: a.motivation,
          assignedRegion: a.assignedRegion ?? "",
          responsibilities: a.responsibilities ?? "",
          status: a.status,
        }))}
        campaigns={campaigns.map((c) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          region: c.region,
          dueDate: c.dueDate ? c.dueDate.toISOString() : null,
          status: c.status,
          reportsCount: c._count.reports,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminAmbassadorsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading ambassadors...</div>}>
      <AdminAmbassadorsContent />
    </Suspense>
  );
}
