import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminSupportClient } from "@/components/admin/admin-support-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Support Queue — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/support");
  const [tickets, staff] = await Promise.all([
    prisma.supportTicket.findMany({
      include: { student: { select: { name: true, email: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { key: "ADMIN" }, isActive: true },
      select: { id: true, name: true, email: true },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Help Desk Administration"
        title="Support Ticket Queue"
        description="Assign tickets, record internal notes, update resolution status, and respond to users."
      />
      <AdminSupportClient
        tickets={tickets.map((t) => ({
          id: t.id,
          subject: t.subject,
          category: t.category,
          message: t.message,
          status: t.status,
          response: t.response,
          internalNote: t.internalNote,
          requesterName: t.student.name ?? t.student.email,
          requesterEmail: t.student.email,
          assignedToId: t.assignedToId,
          createdAt: t.createdAt.toISOString(),
        }))}
        staff={staff.map((s) => ({ id: s.id, name: s.name ?? s.email }))}
      />
    </AdminShell>
  );
}

export default function AdminSupportPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading support queue...</div>}>
      <Content />
    </Suspense>
  );
}
