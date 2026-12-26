import { Suspense } from "react";
import type { Metadata } from "next";
import { Award } from "lucide-react";
import { MyCertificatesClient } from "@/components/student/my-certificates-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Course Certificates — EcoWeave Student Portal",
};

async function MyCertificatesView() {
  return (
    <StudentPortalLayout contextPath="/student/my-certificates">
      {async (user) => {
        const [enrollments, progressRows, passedAttempts, certs] = await Promise.all([
          prisma.courseEnrollment.findMany({
            where: { studentId: user.id },
            include: {
              course: {
                include: {
                  lessons: { where: { isDraft: false }, select: { id: true } },
                  assessments: { select: { id: true, title: true } },
                },
              },
            },
          }),
          prisma.lessonProgress.findMany({
            where: { studentId: user.id, isCompleted: true },
            select: { lessonId: true },
          }),
          prisma.assessmentAttempt.findMany({
            where: { studentId: user.id, passed: true, needsManualGrading: false },
            select: { assessmentId: true },
          }),
          prisma.courseCertificate.findMany({
            where: { studentId: user.id, revokedAt: null },
          }),
        ]);

        const doneIds = new Set(progressRows.map((p) => p.lessonId));
        const passedIds = new Set(passedAttempts.map((a) => a.assessmentId));
        const certMap = new Map(certs.map((c) => [c.courseId, c]));

        const items = enrollments.map((e) => {
          const total = e.course.lessons.length;
          const done = e.course.lessons.filter((l) => doneIds.has(l.id)).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const missingAssessment = e.course.assessments.find(
            (a) => !passedIds.has(a.id)
          );
          const eligible = total > 0 && done >= total && !missingAssessment;
          const reason =
            total === 0
              ? "Course has no published lessons yet."
              : done < total
                ? `Complete remaining lessons (${done}/${total}).`
                : missingAssessment
                  ? `Pass required assessment: ${missingAssessment.title}.`
                  : null;
          const cert = certMap.get(e.courseId);

          return {
            courseId: e.courseId,
            courseTitle: e.course.title,
            progressPercent: pct,
            eligible,
            reason,
            certificate: cert
              ? {
                  certificateNumber: cert.certificateNumber,
                  issuedAt: cert.issuedAt.toISOString(),
                  issuedBy: cert.issuedBy,
                }
              : null,
          };
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="LMS Credentials"
              title="My Course Certificates"
              description="Certificates are issued strictly after all published lessons are completed and required assessments are passed."
            />
            {items.length === 0 ? (
              <StudentEmptyState
                icon={<Award className="h-5 w-5" />}
                title="No enrolled courses yet"
                description="Enrol in and complete EcoWeave courses to unlock verifiable certificates."
                actionLabel="Browse Courses"
                actionHref="/student/my-courses"
              />
            ) : (
              <MyCertificatesClient items={items} />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentMyCertificatesPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <MyCertificatesView />
    </Suspense>
  );
}
