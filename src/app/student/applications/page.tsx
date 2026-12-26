import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { FileCheck2 } from "lucide-react";
import { ApplicationsTable } from "@/components/student/applications-table";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Applications — EcoWeave Student Portal",
};

async function ApplicationsView() {
  return (
    <StudentPortalLayout contextPath="/student/applications">
      {async (user) => {
        const applications = await prisma.internshipApplication.findMany({
          where: { studentId: user.id },
          include: {
            internship: { select: { title: true, domain: true } },
          },
          orderBy: { submittedAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Internship Tracker"
              title="My Applications"
              description="Monitor submission status, selection decisions, and supporting documents."
              actions={
                <Link
                  href="/student/internships"
                  className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  Browse Internships
                </Link>
              }
            />

            {applications.length === 0 ? (
              <StudentEmptyState
                icon={<FileCheck2 className="h-5 w-5" />}
                title="No internship applications yet"
                description="Explore available internship domains and submit your first application to track progress here."
                actionLabel="Browse Internships"
                actionHref="/student/internships"
              />
            ) : (
              <ApplicationsTable
                rows={applications.map((a) => ({
                  id: a.id,
                  internshipTitle: a.internship.title,
                  domain: a.internship.domain,
                  status: a.status,
                  decisionNote: a.decisionNote,
                  submittedAt: a.submittedAt.toISOString(),
                  resumeFileId: a.resumeFileId,
                }))}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentApplicationsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <ApplicationsView />
    </Suspense>
  );
}
