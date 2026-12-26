import { Suspense } from "react";
import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import { MentorInternshipsClient } from "@/components/ims/mentor-internships-client";
import { MentorShell } from "@/components/ims/mentor-shell";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Mentor Internships — EcoWeave Technologies",
};

async function MentorInternshipsContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/internships");

  const links = await prisma.internshipMentor.findMany({
    where: { mentorId: mentor.id },
    include: {
      internship: {
        include: {
          assignments: {
            where: { mentorId: mentor.id },
            include: {
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  profile: { select: { college: true, department: true, skills: true } },
                },
              },
              completion: { select: { status: true } },
              evaluation: { select: { id: true } },
            },
          },
          tasks: {
            where: { mentorId: mentor.id },
            include: {
              submissions: {
                include: { student: { select: { name: true, email: true } } },
                orderBy: { version: "desc" },
              },
            },
            orderBy: { createdAt: "desc" },
          },
          milestones: {
            where: { mentorId: mentor.id },
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Mentorship"
        title="Assigned Internships"
        description="Manage tasks, milestones, submission reviews, feedback, attendance notes, and final evaluations for your assigned students."
      />

      {links.length === 0 ? (
        <StudentEmptyState
          icon={<Briefcase className="h-5 w-5" />}
          title="No internships assigned yet"
          description="Once an administrator assigns you to an internship cohort, your students and workspace tools will appear here."
        />
      ) : (
        <MentorInternshipsClient
          internships={links.map(({ internship }) => ({
            id: internship.id,
            title: internship.title,
            domain: internship.domain,
            durationLabel: internship.durationLabel,
            assignments: internship.assignments.map((a) => ({
              id: a.id,
              studentId: a.student.id,
              studentName: a.student.name ?? a.student.email,
              studentEmail: a.student.email,
              college: a.student.profile?.college ?? "",
              department: a.student.profile?.department ?? "",
              skills: a.student.profile?.skills ?? "",
              completionStatus: a.completion?.status ?? "IN_PROGRESS",
              evaluationSubmitted: Boolean(a.evaluation),
            })),
            tasks: internship.tasks.map((t) => ({
              id: t.id,
              title: t.title,
              studentId: t.studentId,
              dueDate: t.dueDate ? t.dueDate.toISOString() : null,
              status: t.status,
              submissions: t.submissions.map((s) => ({
                id: s.id,
                studentId: s.studentId,
                studentName: s.student.name ?? s.student.email,
                version: s.version,
                notes: s.notes,
                deliverableUrl: s.deliverableUrl,
                fileId: s.fileId,
                status: s.status,
                submittedAt: s.submittedAt.toISOString(),
              })),
            })),
            milestones: internship.milestones.map((m) => ({
              id: m.id,
              title: m.title,
              dueDate: m.dueDate ? m.dueDate.toISOString() : null,
              status: m.status,
            })),
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorInternshipsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading mentor internships...</div>}>
      <MentorInternshipsContent />
    </Suspense>
  );
}
