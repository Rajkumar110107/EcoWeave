import { Suspense } from "react";
import type { Metadata } from "next";
import { Users } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorStudentsClient } from "@/components/mentor/mentor-students-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Assigned Students — EcoWeave Mentor Portal",
};

async function MentorStudentsContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/students");

  const assignments = await prisma.mentorAssignment.findMany({
    where: { mentorId: mentor.id },
    include: {
      internship: { select: { title: true, domain: true } },
      application: { select: { status: true } },
      completion: { select: { status: true } },
      student: {
        select: {
          name: true,
          email: true,
          profile: {
            select: {
              college: true,
              department: true,
              degree: true,
              academicYear: true,
              skills: true,
              areasOfInterest: true,
              projectsSummary: true,
            },
          },
        },
      },
      attendance: { select: { status: true } },
      mentorNotes: {
        where: { mentorId: mentor.id },
        orderBy: { createdAt: "desc" },
        select: { id: true, content: true, createdAt: true },
      },
    },
    orderBy: { assignedAt: "desc" },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Mentorship Roster"
        title="Assigned Students"
        description="Search and review profiles exclusively for students assigned to you, and keep private mentoring notes."
      />
      {assignments.length === 0 ? (
        <StudentEmptyState
          icon={<Users className="h-5 w-5" />}
          title="No students assigned yet"
          description="Only students assigned to you by an administrator appear here."
        />
      ) : (
        <MentorStudentsClient
          students={assignments.map((a) => {
            const totalAtt = a.attendance.length;
            const presentAtt = a.attendance.filter((r) => r.status === "PRESENT").length;
            return {
              assignmentId: a.id,
              studentName: a.student.name ?? a.student.email,
              studentEmail: a.student.email,
              internshipTitle: a.internship.title,
              domain: a.internship.domain,
              college: a.student.profile?.college ?? "",
              department: a.student.profile?.department ?? "",
              degree: a.student.profile?.degree ?? "",
              academicYear: a.student.profile?.academicYear ?? "",
              skills: a.student.profile?.skills ?? "",
              areasOfInterest: a.student.profile?.areasOfInterest ?? "",
              projectsSummary: a.student.profile?.projectsSummary ?? "",
              applicationStatus: a.application.status,
              completionStatus: a.completion?.status ?? "IN_PROGRESS",
              attendancePercent:
                totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : null,
              notes: a.mentorNotes.map((n) => ({
                id: n.id,
                content: n.content,
                createdAt: n.createdAt.toISOString(),
              })),
            };
          })}
        />
      )}
    </MentorShell>
  );
}

export default function MentorStudentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading students...</div>}>
      <MentorStudentsContent />
    </Suspense>
  );
}
