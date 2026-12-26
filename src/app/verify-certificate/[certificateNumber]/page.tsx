import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle, Award, CheckCircle2 } from "lucide-react";
import { PageFrame } from "@/components/page-frame";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Verify Certificate — EcoWeave Technologies",
  description: "Publicly verify EcoWeave Technologies course and internship certificates.",
};

async function VerificationResult({
  paramsPromise,
}: {
  paramsPromise: Promise<{ certificateNumber: string }>;
}) {
  const { certificateNumber } = await paramsPromise;
  const normalized = decodeURIComponent(certificateNumber).trim().toUpperCase();

  let validRecord: {
    number: string;
    recipient: string;
    title: string;
    issuedBy: string;
    issuedAt: Date;
    kind: string;
  } | null = null;

  try {
    const courseCert = await prisma.courseCertificate.findUnique({
      where: { certificateNumber: normalized },
      select: {
        certificateNumber: true,
        issuedAt: true,
        issuedBy: true,
        revokedAt: true,
        student: { select: { name: true } },
        course: { select: { title: true } },
      },
    });

    if (courseCert && !courseCert.revokedAt) {
      validRecord = {
        number: courseCert.certificateNumber,
        recipient: courseCert.student.name ?? "Verified Learner",
        title: courseCert.course.title,
        issuedBy: courseCert.issuedBy,
        issuedAt: courseCert.issuedAt,
        kind: "Course Completion Certificate",
      };
    } else {
      const issuedDoc = await prisma.issuedDocument.findFirst({
        where: {
          referenceCode: normalized,
          isApproved: true,
          issuedAt: { not: null },
        },
        select: {
          referenceCode: true,
          title: true,
          issuedBy: true,
          issuedAt: true,
          student: { select: { name: true } },
        },
      });
      if (issuedDoc?.issuedAt) {
        validRecord = {
          number: issuedDoc.referenceCode,
          recipient: issuedDoc.student.name ?? "Verified Learner",
          title: issuedDoc.title,
          issuedBy: issuedDoc.issuedBy,
          issuedAt: issuedDoc.issuedAt,
          kind: "Issued Credential",
        };
      }
    }
  } catch {
    validRecord = null;
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-sm sm:p-10">
      {validRecord ? (
        <>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-primary/25 bg-champagne/70 text-primary">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-secondary">
            Certificate Verified
          </p>
          <h1 className="mt-2 font-serif text-[2rem] font-semibold text-espresso">
            {validRecord.title}
          </h1>
          <dl className="mt-6 space-y-3 rounded-xl border border-border bg-background p-5 text-left text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Certificate Number</dt>
              <dd className="font-mono font-semibold text-primary">{validRecord.number}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Awarded To</dt>
              <dd className="font-semibold text-espresso">{validRecord.recipient}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Credential Type</dt>
              <dd className="text-espresso">{validRecord.kind}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Issued On</dt>
              <dd className="text-espresso">{formatDate(validRecord.issuedAt)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-secondary">Issuing Authority</dt>
              <dd className="text-espresso">{validRecord.issuedBy}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[0.72rem] text-secondary">
            Private personal contact details are intentionally hidden on public verification pages.
          </p>
        </>
      ) : (
        <>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#8E3B2E]/25 bg-[#FDF1EE] text-[#7D2E22]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-[2rem] font-semibold text-espresso">
            Certificate Not Found
          </h1>
          <p className="mt-3 text-sm text-secondary">
            No active EcoWeave certificate matched reference{" "}
            <code className="font-mono text-espresso">{normalized}</code>.
          </p>
        </>
      )}

      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
      >
        <Award className="h-4 w-4" />
        <span>Return to EcoWeave</span>
      </Link>
    </div>
  );
}

export default function VerifyCertificatePage(props: {
  params: Promise<{ certificateNumber: string }>;
}) {
  return (
    <PageFrame>
      <section className="bg-background px-5 py-16 sm:py-24">
        <Suspense fallback={<div className="p-10 text-center text-sm text-secondary">Checking credential...</div>}>
          <VerificationResult paramsPromise={props.params} />
        </Suspense>
      </section>
    </PageFrame>
  );
}
