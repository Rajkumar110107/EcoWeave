import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminAnnouncementsClient } from "@/components/admin/admin-announcements-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Announcements — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/announcements");
  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Platform Communication"
        title="Announcements"
        description="Draft, schedule, publish, and archive announcements targeted to specific user roles or everyone."
      />
      <AdminAnnouncementsClient
        announcements={announcements.map((a) => ({
          id: a.id,
          title: a.title,
          body: a.body,
          targetRoles: a.targetRoles,
          status: a.status,
          scheduledFor: a.scheduledFor ? a.scheduledFor.toISOString() : null,
          publishedAt: a.publishedAt ? a.publishedAt.toISOString() : null,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminAnnouncementsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading announcements...</div>}>
      <Content />
    </Suspense>
  );
}
