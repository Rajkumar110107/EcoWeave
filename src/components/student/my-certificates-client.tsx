"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Award, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/student-helpers";

type EligibleCourse = {
  courseId: string;
  courseTitle: string;
  progressPercent: number;
  eligible: boolean;
  reason: string | null;
  certificate: {
    certificateNumber: string;
    issuedAt: string;
    issuedBy: string;
  } | null;
};

export function MyCertificatesClient({ items }: { items: EligibleCourse[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const claim = async (courseId: string) => {
    setBusyId(courseId);
    setMsg(null);
    const res = await fetch("/api/student/courses/certificates/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? { type: "success", text: body.message ?? "Issued!" } : { type: "error", text: body.error ?? "Failed." });
    if (res.ok) router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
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

      <div className="grid gap-5 md:grid-cols-2">
        {items.map((item) => (
          <article key={item.courseId} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-[1.48rem] font-semibold text-espresso">
                  {item.courseTitle}
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  Progress: {item.progressPercent}%
                </p>
              </div>
              <Award className="h-5 w-5 shrink-0 text-primary" />
            </div>

            {item.certificate ? (
              <div className="mt-5 rounded-xl border border-primary/25 bg-champagne/55 p-4 text-xs">
                <p className="font-mono font-semibold text-espresso">
                  {item.certificate.certificateNumber}
                </p>
                <p className="mt-1 text-secondary">
                  Issued {formatDate(item.certificate.issuedAt)} &middot; {item.certificate.issuedBy}
                </p>
                <Link
                  href={`/verify-certificate/${item.certificate.certificateNumber}`}
                  className="mt-3 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <span>Verify Publicly</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : item.eligible ? (
              <button
                type="button"
                disabled={busyId === item.courseId}
                onClick={() => claim(item.courseId)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso"
              >
                {busyId === item.courseId && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Issue Verified Certificate</span>
              </button>
            ) : (
              <p className="mt-5 rounded-lg border border-border bg-background px-3.5 py-2.5 text-xs text-secondary">
                {item.reason ?? "Complete all course lessons and required assessments to unlock."}
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
