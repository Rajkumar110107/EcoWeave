import { Suspense } from "react";
import type { Metadata } from "next";
import { AmbassadorApplyClient } from "@/components/student/ambassador-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StatusBadge, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/student-helpers";

export const metadata: Metadata = {
  title: "Student Ambassador — EcoWeave Student Portal",
};

async function AmbassadorView() {
  return (
    <StudentPortalLayout contextPath="/student/ambassador">
      {async (user) => {
        const application = await prisma.ambassadorApplication.findUnique({
          where: { studentId: user.id },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Campus Leadership"
              title="Student Ambassador Programme"
              description="Apply to represent EcoWeave Technologies on your campus and foster peer learning initiatives."
            />

            {application ? (
              <div className="max-w-2xl rounded-2xl border border-border bg-surface p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-[1.6rem] font-semibold text-espresso">
                    Your Application
                  </h2>
                  <StatusBadge status={application.status} />
                </div>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-4 border-b border-border/70 pb-2">
                    <dt className="text-secondary">College</dt>
                    <dd className="font-medium text-espresso">{application.college}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-border/70 pb-2">
                    <dt className="text-secondary">Department</dt>
                    <dd className="font-medium text-espresso">{application.department}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-border/70 pb-2">
                    <dt className="text-secondary">Submitted</dt>
                    <dd className="font-medium text-espresso">{formatDate(application.createdAt)}</dd>
                  </div>
                </dl>
                <p className="mt-4 text-sm leading-relaxed text-secondary">
                  {application.motivation}
                </p>
              </div>
            ) : (
              <AmbassadorApplyClient
                defaults={{
                  college: user.profile?.college ?? "",
                  department: user.profile?.department ?? "",
                  academicYear: user.profile?.academicYear ?? "",
                }}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentAmbassadorPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <AmbassadorView />
    </Suspense>
  );
}
