import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminPaymentsClient } from "@/components/admin/admin-payments-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { isRazorpayConfigured } from "@/lib/payments";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Payments & Orders — EcoWeave Admin",
};

async function AdminPaymentsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/payments");

  const orders = await prisma.courseOrder.findMany({
    include: {
      student: { select: { name: true, email: true } },
      course: { select: { title: true } },
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { providerPaymentId: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Revenue & Transactions"
        title="Payments & Orders"
        description="Track course checkout orders, verified payment references, and authorized provider refunds."
      />
      <AdminPaymentsClient
        gatewayConfigured={isRazorpayConfigured()}
        orders={orders.map((o) => ({
          id: o.id,
          orderRef: o.orderRef,
          studentName: o.student.name ?? o.student.email,
          studentEmail: o.student.email,
          courseTitle: o.course.title,
          amountCents: o.amountCents,
          currency: o.currency,
          status: o.status,
          providerPaymentId: o.transactions[0]?.providerPaymentId ?? null,
          createdAt: o.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading payments...</div>}>
      <AdminPaymentsContent />
    </Suspense>
  );
}
