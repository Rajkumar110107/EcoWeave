import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { AdminAmbassadorsClient } from "@/components/admin/admin-ambassadors-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ambassador Applications — EcoWeave Admin",
};

async function AdminAmbassadorApplicationsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/ambassador-applications");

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
        title="Ambassador Applications"
        description="Review submitted applications, assign regions and responsibilities, and export records as CSV."
        actions={
          <Link
            href="/api/admin/ambassadors/export"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-espresso hover:bg-soft-beige"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Link>
        }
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

export default function AdminAmbassadorApplicationsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading applications...</div>}>
      <AdminAmbassadorApplicationsContent />
    </Suspense>
  );
}
