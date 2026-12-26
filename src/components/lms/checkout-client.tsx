"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/student-helpers";

export function CheckoutClient({
  courseId,
  courseTitle,
  amountCents,
  currency,
  gatewayConfigured,
}: {
  courseId: string;
  courseTitle: string;
  amountCents: number;
  currency: string;
  gatewayConfigured: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartCheckout = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const body = (await res.json()) as {
        configured?: boolean;
        error?: string;
        order?: { orderRef: string };
      };
      if (!res.ok) {
        setError(body.error ?? "Unable to create payment order.");
      } else {
        setError(
          `Order ${body.order?.orderRef ?? ""} created server-side. Complete payment using the configured Razorpay checkout script and server-side signature verification (/api/payments/verify).`
        );
      }
    } catch {
      setError("Network error contacting checkout API.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-7 sm:p-9">
      <div className="flex items-center gap-3 border-b border-border pb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft-beige text-primary">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
            Secure Course Checkout
          </p>
          <h1 className="font-serif text-[1.75rem] font-semibold text-espresso">
            {courseTitle}
          </h1>
        </div>
      </div>

      <dl className="mt-5 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-secondary">Course Fee</dt>
          <dd className="font-semibold text-espresso">
            {formatCurrency(amountCents, currency)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-secondary">Provider</dt>
          <dd className="text-espresso">Razorpay (Server-verified HMAC)</dd>
        </div>
      </dl>

      {!gatewayConfigured && (
        <div className="mt-6 rounded-xl border border-primary/25 bg-soft-beige p-4 text-xs leading-relaxed text-espresso">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <AlertCircle className="h-4 w-4 text-primary" />
            Payment Gateway Configuration Required
          </p>
          <p className="mt-2 text-secondary">
            Live payment processing is currently disabled because{" "}
            <code className="font-mono text-espresso">RAZORPAY_KEY_ID</code> and{" "}
            <code className="font-mono text-espresso">RAZORPAY_KEY_SECRET</code>{" "}
            are not set in this environment. No simulated payments are permitted.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-[#8E3B2E]/30 bg-[#FDF1EE] px-4 py-3 text-xs text-[#6B271D]">
          {error}
        </div>
      )}

      <div className="mt-6 flex items-center gap-2 text-xs text-secondary">
        <ShieldCheck className="h-4 w-4 text-primary" />
        <span>Orders are verified strictly server-side before enrolment activates.</span>
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || !gatewayConfigured}
          onClick={handleStartCheckout}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-surface hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{gatewayConfigured ? "Create Payment Order" : "Gateway Not Configured"}</span>
        </button>
        <Link
          href="/student/my-courses"
          className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-5 py-3 text-sm font-medium text-espresso hover:bg-soft-beige"
        >
          Back
        </Link>
      </div>
    </div>
  );
}
