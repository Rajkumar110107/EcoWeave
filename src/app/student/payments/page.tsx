import { Suspense } from "react";
import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import {
  StatusBadge,
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Payments — EcoWeave Student Portal",
};

async function PaymentsView() {
  return (
    <StudentPortalLayout contextPath="/student/payments">
      {async (user) => {
        // Strictly display ONLY verified transactions
        const payments = await prisma.payment.findMany({
          where: { studentId: user.id, status: "VERIFIED" },
          orderBy: { verifiedAt: "desc" },
        });

        const receiptIds = payments
          .map((p) => p.receiptDocId)
          .filter((id): id is string => Boolean(id));

        const approvedReceipts =
          receiptIds.length > 0
            ? await prisma.issuedDocument.findMany({
                where: {
                  id: { in: receiptIds },
                  studentId: user.id,
                  isApproved: true,
                  issuedAt: { not: null },
                },
                select: { id: true, fileId: true, referenceCode: true },
              })
            : [];

        const receiptMap = new Map(approvedReceipts.map((r) => [r.id, r]));

        return (
          <>
            <StudentPageHeader
              eyebrow="Billing & Receipts"
              title="Payments"
              description="Verified transaction history, references, amounts, and approved payment receipts."
            />

            {payments.length === 0 ? (
              <StudentEmptyState
                icon={<CreditCard className="h-5 w-5" />}
                title="No verified payments recorded"
                description="Only verified payment transactions appear here. Once a transaction is confirmed, its reference and receipt will be available."
              />
            ) : (
              <div className="rounded-2xl border border-border bg-surface p-6">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                        <th className="py-3 pr-4">Reference</th>
                        <th className="py-3 pr-4">Description</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {payments.map((payment) => {
                        const receipt = payment.receiptDocId
                          ? receiptMap.get(payment.receiptDocId)
                          : undefined;
                        return (
                          <tr key={payment.id}>
                            <td className="py-4 pr-4 font-mono text-xs text-primary">
                              {payment.reference}
                            </td>
                            <td className="py-4 pr-4 text-espresso">
                              {payment.description}
                            </td>
                            <td className="py-4 pr-4 font-semibold text-espresso">
                              {formatCurrency(payment.amountCents, payment.currency)}
                            </td>
                            <td className="py-4 pr-4 text-xs text-secondary">
                              {formatDate(payment.verifiedAt ?? payment.createdAt)}
                            </td>
                            <td className="py-4 pr-4">
                              <StatusBadge status={payment.status} />
                            </td>
                            <td className="py-4 text-right text-xs">
                              {receipt?.fileId ? (
                                <a
                                  href={`/api/student/files/${receipt.fileId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold text-primary hover:underline"
                                >
                                  Download
                                </a>
                              ) : (
                                <span className="text-secondary">
                                  {receipt ? receipt.referenceCode : "Pending"}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentPaymentsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <PaymentsView />
    </Suspense>
  );
}
