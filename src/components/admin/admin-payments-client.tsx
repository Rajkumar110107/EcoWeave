"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatCurrency, formatDate } from "@/lib/student-helpers";

type OrderDTO = {
  id: string;
  orderRef: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  amountCents: number;
  currency: string;
  status: string;
  providerPaymentId: string | null;
  createdAt: string;
};

export function AdminPaymentsClient({
  orders,
  gatewayConfigured,
}: {
  orders: OrderDTO[];
  gatewayConfigured: boolean;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleRefund = async (orderId: string) => {
    if (!window.confirm("Issue a full refund via the payment provider for this order?")) return;
    setBusyId(orderId);
    setMsg(null);
    const res = await fetch(`/api/admin/payments/${orderId}/refund`, { method: "POST" });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? { type: "success", text: body.message ?? "Refunded." } : { type: "error", text: body.error ?? "Refund failed." });
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      {!gatewayConfigured && (
        <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-soft-beige px-4 py-3 text-xs text-espresso">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Razorpay credentials (<code className="font-mono">RAZORPAY_KEY_ID</code> /{" "}
            <code className="font-mono">RAZORPAY_KEY_SECRET</code>) are not configured. Live payments and refunds remain disabled until set.
          </span>
        </div>
      )}

      {msg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            msg.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {msg.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6">
        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-secondary">No course payment orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                  <th className="py-3 pr-4">Order Ref</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-4 pr-4 font-mono text-xs text-primary">
                      {o.orderRef}
                      {o.providerPaymentId && <span className="block text-[0.66rem] text-secondary">{o.providerPaymentId}</span>}
                    </td>
                    <td className="py-4 pr-4 text-xs">
                      <p className="font-semibold text-espresso">{o.studentName}</p>
                      <p className="text-secondary">{o.studentEmail}</p>
                    </td>
                    <td className="py-4 pr-4 text-xs text-espresso">{o.courseTitle}</td>
                    <td className="py-4 pr-4 font-semibold text-espresso">
                      {formatCurrency(o.amountCents, o.currency)}
                    </td>
                    <td className="py-4 pr-4"><StatusBadge status={o.status} /></td>
                    <td className="py-4 pr-4 text-xs text-secondary">{formatDate(o.createdAt)}</td>
                    <td className="py-4 text-right">
                      {o.status === "PAID" ? (
                        <button
                          type="button"
                          disabled={busyId === o.id || !gatewayConfigured}
                          onClick={() => handleRefund(o.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE] disabled:opacity-50"
                        >
                          {busyId === o.id && <Loader2 className="h-3 w-3 animate-spin" />}
                          <span>Refund</span>
                        </button>
                      ) : (
                        <span className="text-xs text-secondary">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
