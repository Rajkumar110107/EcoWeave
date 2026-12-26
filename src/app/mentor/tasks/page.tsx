import { Suspense } from "react";
import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorTasksClient } from "@/components/mentor/mentor-tasks-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Tasks & Milestones — EcoWeave Mentor Portal",
};

async function MentorTasksContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/tasks");

  const [links, tasks] = await Promise.all([
    prisma.internshipMentor.findMany({
      where: { mentorId: mentor.id },
      include: {
        internship: {
          select: {
            id: true,
            title: true,
            assignments: {
              where: { mentorId: mentor.id },
              include: { student: { select: { id: true, name: true, email: true } } },
            },
          },
        },
      },
    }),
    prisma.internshipTask.findMany({
      where: { mentorId: mentor.id },
      include: {
        internship: { select: { title: true } },
        student: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Task Management"
        title="Tasks & Milestones"
        description="Assign tasks individually or to authorized groups, attach learning resources, and manage lifecycle status."
      />
      {links.length === 0 ? (
        <StudentEmptyState
          icon={<ListChecks className="h-5 w-5" />}
          title="No assigned internships"
          description="Tasks can be created once you are assigned to an internship cohort."
        />
      ) : (
        <MentorTasksClient
          internships={links.map((l) => ({
            id: l.internship.id,
            title: l.internship.title,
            students: l.internship.assignments.map((a) => ({
              id: a.student.id,
              name: a.student.name ?? a.student.email,
            })),
          }))}
          tasks={tasks.map((t) => ({
            id: t.id,
            title: t.title,
            description: t.description,
            deliverableSpec: t.deliverableSpec,
            resourceUrl: t.resourceUrl,
            resourceFileId: t.resourceFileId,
            internshipTitle: t.internship.title,
            studentName: t.student ? t.student.name ?? t.student.email : null,
            startDate: t.startDate ? t.startDate.toISOString() : null,
            dueDate: t.dueDate ? t.dueDate.toISOString() : null,
            status: t.status,
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorTasksPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading tasks...</div>}>
      <MentorTasksContent />
    </Suspense>
  );
}
