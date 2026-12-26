import { Suspense } from "react";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { AdminShell } from "@/components/ims/admin-shell";
import { MentorShell } from "@/components/ims/mentor-shell";
import { InstructorDashboardClient } from "@/components/lms/instructor-dashboard-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Instructor Dashboard — EcoWeave Technologies",
};

async function InstructorContent() {
  const user = await requireRole(["MENTOR", "ADMIN"], "/instructor/dashboard");

  const courses = await prisma.course.findMany({
    where: user.role === "ADMIN" ? {} : { instructorId: user.id },
    include: {
      _count: { select: { enrollments: true, lessons: true } },
      assessments: {
        include: {
          attempts: {
            where: { needsManualGrading: true },
            include: { student: { select: { name: true, email: true } } },
          },
        },
      },
      assignments: {
        include: {
          submissions: {
            take: 8,
            orderBy: { submittedAt: "desc" },
            include: { student: { select: { name: true, email: true } } },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const body = (
    <>
      <StudentPageHeader
        eyebrow="Instructor Workspace"
        title="Course Instruction"
        description="Manage assigned courses, review student enrolments and submissions, grade manual assessments, and publish course announcements."
      />
      {courses.length === 0 ? (
        <StudentEmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No courses assigned yet"
          description="Only courses explicitly assigned to you appear in your Instructor Workspace."
        />
      ) : (
        <InstructorDashboardClient
          courses={courses.map((c) => ({
            id: c.id,
            code: c.code,
            title: c.title,
            enrollmentsCount: c._count.enrollments,
            lessonsCount: c._count.lessons,
            pendingGrades: c.assessments.flatMap((a) =>
              a.attempts.map((at) => ({
                attemptId: at.id,
                assessmentTitle: a.title,
                studentName: at.student.name ?? at.student.email,
                answers:
                  at.answers && typeof at.answers === "object"
                    ? (at.answers as Record<string, unknown>)
                    : {},
                objectiveScore: at.scorePercent,
              }))
            ),
            submissions: c.assignments.flatMap((a) =>
              a.submissions.map((s) => ({
                id: s.id,
                assignmentTitle: a.title,
                studentName: s.student.name ?? s.student.email,
                status: s.status,
              }))
            ),
          }))}
        />
      )}
    </>
  );

  if (user.role === "ADMIN") {
    return (
      <AdminShell adminName={user.name ?? "Admin"} adminEmail={user.email}>
        {body}
      </AdminShell>
    );
  }

  return (
    <MentorShell mentorName={user.name ?? "Instructor"} mentorEmail={user.email}>
      {body}
    </MentorShell>
  );
}

export default function InstructorDashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading instructor workspace...</div>}>
      <InstructorContent />
    </Suspense>
  );
}
