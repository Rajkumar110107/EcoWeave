import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/components/ims/admin-shell";
import { MentorAssignmentsClient } from "@/components/ims/mentor-assignments-client";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Mentor Assignments — EcoWeave Admin",
};

async function AssignmentsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/mentor-assignments");

  const [selectedApps, mentors] = await Promise.all([
    prisma.internshipApplication.findMany({
      where: { status: "SELECTED" },
      include: {
        student: { select: { name: true, email: true } },
        internship: { select: { title: true, domain: true } },
        assignment: { select: { mentorId: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      where: { isActive: true, role: { key: "MENTOR" } },
      select: {
        id: true,
        name: true,
        email: true,
        profile: { select: { qualification: true } },
        _count: {
          select: {
            mentorAssignments: true,
            internshipMentorLinks: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Assignment Control"
        title="Mentor Assignments"
        description="Assign mentors to selected interns, review mentor workloads, and reassign placements safely."
      />
      <MentorAssignmentsClient
        selectedApps={selectedApps.map((a) => ({
          applicationId: a.id,
          studentName: a.student.name ?? "Student",
          studentEmail: a.student.email,
          internshipTitle: a.internship.title,
          domain: a.internship.domain,
          currentMentorId: a.assignment?.mentorId ?? "",
        }))}
        mentors={mentors.map((m) => ({
          id: m.id,
          name: m.name ?? m.email,
          email: m.email,
          qualification: m.profile?.qualification ?? "",
          assignedStudents: m._count.mentorAssignments,
          linkedInternships: m._count.internshipMentorLinks,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminMentorAssignmentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading mentor assignments...</div>}>
      <AssignmentsContent />
    </Suspense>
  );
}
