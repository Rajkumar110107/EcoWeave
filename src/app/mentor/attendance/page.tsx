import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarCheck } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorAttendanceClient } from "@/components/mentor/mentor-attendance-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Attendance & Participation — EcoWeave Mentor Portal",
};

async function MentorAttendanceContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/attendance");

  const [assignments, records] = await Promise.all([
    prisma.mentorAssignment.findMany({
      where: { mentorId: mentor.id },
      include: {
        student: { select: { name: true, email: true } },
        internship: { select: { title: true } },
        attendance: { select: { status: true } },
      },
    }),
    prisma.attendanceRecord.findMany({
      where: { mentorId: mentor.id },
      include: {
        student: { select: { name: true, email: true } },
        assignment: { include: { internship: { select: { title: true } } } },
      },
      orderBy: { sessionDate: "desc" },
      take: 100,
    }),
  ]);

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Participation"
        title="Attendance & Participation"
        description="Log attendance and participation notes for your assigned students and review summaries."
      />
      {assignments.length === 0 ? (
        <StudentEmptyState
          icon={<CalendarCheck className="h-5 w-5" />}
          title="No assigned students"
          description="Attendance can be tracked once students are assigned to you."
        />
      ) : (
        <MentorAttendanceClient
          summaries={assignments.map((a) => ({
            assignmentId: a.id,
            studentName: a.student.name ?? a.student.email,
            internshipTitle: a.internship.title,
            totalSessions: a.attendance.length,
            presentCount: a.attendance.filter((r) => r.status === "PRESENT").length,
            absentCount: a.attendance.filter((r) => r.status === "ABSENT").length,
            excusedCount: a.attendance.filter((r) => r.status === "EXCUSED").length,
          }))}
          records={records.map((r) => ({
            id: r.id,
            studentName: r.student.name ?? r.student.email,
            internshipTitle: r.assignment.internship.title,
            sessionTitle: r.sessionTitle,
            sessionDate: r.sessionDate.toISOString(),
            status: r.status,
            participationNote: r.participationNote,
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorAttendancePage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading attendance...</div>}>
      <MentorAttendanceContent />
    </Suspense>
  );
}
