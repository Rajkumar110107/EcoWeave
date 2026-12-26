import { Suspense } from "react";
import type { Metadata } from "next";
import { IdCard } from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import {
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "My ID Card — EcoWeave Student Portal",
};

async function IdCardView() {
  return (
    <StudentPortalLayout contextPath="/student/id-card">
      {async (user) => {
        const idCard = await prisma.digitalIdCard.findFirst({
          where: {
            studentId: user.id,
            isApproved: true,
            issuedAt: { not: null },
          },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Digital Identity"
              title="My ID Card"
              description="Your official EcoWeave student identity card is displayed here once approved and issued."
            />

            {!idCard ? (
              <StudentEmptyState
                icon={<IdCard className="h-5 w-5" />}
                title="Digital ID card not issued yet"
                description="Identity cards are issued strictly after enrolment approval and verification by EcoWeave Technologies."
              />
            ) : (
              <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-primary/30 bg-espresso text-cream shadow-xl">
                <div className="border-b border-champagne/20 px-7 py-5">
                  <BrandWordmark variant="light" />
                </div>
                <div className="px-7 py-7">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-champagne">
                    Official Student Identity
                  </p>
                  <h2 className="mt-2 font-serif text-[2rem] font-semibold text-cream">
                    {user.name ?? "Student"}
                  </h2>
                  <p className="mt-1 text-xs text-cream/75">{user.email}</p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-champagne/20 pt-5 text-xs">
                    <div>
                      <dt className="text-cream/60">Card Number</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-champagne">
                        {idCard.cardNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-cream/60">Cohort</dt>
                      <dd className="mt-0.5 font-medium text-cream">
                        {idCard.cohortLabel ?? "Active Member"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-cream/60">Issued On</dt>
                      <dd className="mt-0.5 font-medium text-cream">
                        {formatDate(idCard.issuedAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-cream/60">Valid Until</dt>
                      <dd className="mt-0.5 font-medium text-cream">
                        {formatDate(idCard.validUntil)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentIdCardPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <IdCardView />
    </Suspense>
  );
}
