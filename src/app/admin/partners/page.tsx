import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPartnersClient } from "@/components/admin/admin-partners-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Industry Partners — EcoWeave Admin",
};

async function AdminPartnersContent() {
  const admin = await requireRole(["ADMIN"], "/admin/partners");

  const partners = await prisma.user.findMany({
    where: { role: { key: "PARTNER" } },
    select: {
      id: true,
      name: true,
      email: true,
      approvalStatus: true,
      isVerifiedAccount: true,
      profile: {
        select: {
          organizationName: true,
          contactPerson: true,
          phoneNumber: true,
          organizationType: true,
          website: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Collaborations"
        title="Industry Partner Management"
        description="Review partner registration requests, verify organization details, and approve or reject accounts."
      />
      <AdminPartnersClient
        partners={partners.map((p) => ({
          id: p.id,
          organizationName: p.profile?.organizationName ?? "",
          contactPerson: p.profile?.contactPerson ?? p.name ?? "",
          email: p.email,
          phoneNumber: p.profile?.phoneNumber ?? "",
          organizationType: p.profile?.organizationType ?? "",
          website: p.profile?.website ?? "",
          approvalStatus: p.approvalStatus,
          isVerifiedAccount: p.isVerifiedAccount,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading partners...</div>}>
      <AdminPartnersContent />
    </Suspense>
  );
}
