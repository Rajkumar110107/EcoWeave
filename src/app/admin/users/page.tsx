import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminUsersClient } from "@/components/admin/admin-users-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "User Management — EcoWeave Admin",
};

async function AdminUsersContent() {
  const admin = await requireRole(["ADMIN"], "/admin/users");

  // Explicitly select only safe fields — never passwordHash or tokens!
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      isSuspended: true,
      suspensionReason: true,
      isVerifiedAccount: true,
      approvalStatus: true,
      emailVerified: true,
      createdAt: true,
      role: { select: { key: true } },
      auditLogs: {
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, event: true, createdAt: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Access Control"
        title="User Management"
        description="Search, filter, verify, activate/deactivate, suspend with reason, review activity, and manage roles securely."
      />
      <AdminUsersClient
        currentAdminId={admin.id}
        users={users.map((u) => ({
          id: u.id,
          name: u.name ?? "",
          email: u.email,
          roleKey: u.role.key,
          isActive: u.isActive,
          isSuspended: u.isSuspended,
          suspensionReason: u.suspensionReason ?? "",
          isVerifiedAccount: u.isVerifiedAccount,
          approvalStatus: u.approvalStatus,
          emailVerified: Boolean(u.emailVerified),
          createdAt: u.createdAt.toISOString(),
          recentEvents: u.auditLogs.map((l) => ({
            id: l.id,
            event: l.event,
            createdAt: l.createdAt.toISOString(),
          })),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading users...</div>}>
      <AdminUsersContent />
    </Suspense>
  );
}
