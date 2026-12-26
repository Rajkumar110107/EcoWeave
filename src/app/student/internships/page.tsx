import { Suspense } from "react";
import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { InternshipsBrowser } from "@/components/student/internships-browser";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { parseQuestionsArray } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Browse Internships — EcoWeave Student Portal",
};

async function InternshipsView() {
  return (
    <StudentPortalLayout contextPath="/student/internships">
      {async (user) => {
        const [internships, existingApps] = await Promise.all([
          prisma.internship.findMany({
            where: { isOpen: true, status: "PUBLISHED" },
            orderBy: { title: "asc" },
          }),
          prisma.internshipApplication.findMany({
            where: { studentId: user.id },
            select: { internshipId: true, status: true },
          }),
        ]);

        const statusMap = new Map(
          existingApps.map((a) => [a.internshipId, a.status])
        );

        return (
          <>
            <StudentPageHeader
              eyebrow="Opportunities"
              title="Browse Internships"
              description="Search and filter open EcoWeave internship tracks, review eligibility criteria, and submit applications directly."
            />

            {internships.length === 0 ? (
              <StudentEmptyState
                icon={<Compass className="h-5 w-5" />}
                title="No internship tracks published yet"
                description="Once the catalog seed script (prisma/seed-student-catalog.ts) is run, available internships will appear here."
              />
            ) : (
              <InternshipsBrowser
                internships={internships.map((i) => ({
                  id: i.id,
                  title: i.title,
                  domain: i.domain,
                  summary: i.summary,
                  description: i.description,
                  eligibility: i.eligibility,
                  durationLabel: i.durationLabel,
                  formatLabel: i.formatLabel,
                  mode: i.mode,
                  isPaid: i.isPaid,
                  stipendAmountCents: i.stipendAmountCents,
                  stipendCurrency: i.stipendCurrency,
                  openings: i.openings,
                  applicationQuestions: parseQuestionsArray(i.applicationQuestions),
                  requiredDocuments: i.requiredDocuments,
                  appliedStatus: statusMap.get(i.id) ?? null,
                }))}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentInternshipsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <InternshipsView />
    </Suspense>
  );
}
