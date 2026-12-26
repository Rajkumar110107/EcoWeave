import { Suspense } from "react";
import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorResearchClient } from "@/components/mentor/mentor-research-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Research Workspace — EcoWeave Mentor Portal",
};

async function MentorResearchContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/research");

  const projects = await prisma.researchProject.findMany({
    where: { mentorId: mentor.id },
    include: {
      requests: {
        where: { status: "APPROVED" },
        include: { student: { select: { id: true, name: true, email: true } } },
      },
      milestones: { orderBy: { orderIndex: "asc" } },
      submissions: {
        include: { student: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Research Supervision"
        title="Research Mentor Workspace"
        description="Manage assigned research projects, milestones, participant tasks, progress report reviews, and final evaluations."
      />
      {projects.length === 0 ? (
        <StudentEmptyState
          icon={<FlaskConical className="h-5 w-5" />}
          title="No research projects assigned"
          description="Administrators will assign research projects to your mentor profile here."
        />
      ) : (
        <MentorResearchClient
          projects={projects.map((p) => ({
            id: p.id,
            title: p.title,
            domain: p.domain,
            status: p.status,
            participants: p.requests.map((r) => ({
              id: r.student.id,
              name: r.student.name ?? r.student.email,
              email: r.student.email,
            })),
            milestones: p.milestones.map((m) => ({
              id: m.id,
              title: m.title,
              dueDate: m.dueDate ? m.dueDate.toISOString() : null,
              status: m.status,
            })),
            submissions: p.submissions.map((s) => ({
              id: s.id,
              studentName: s.student.name ?? s.student.email,
              title: s.title,
              summary: s.summary,
              version: s.version,
              status: s.status,
              mentorFeedback: s.mentorFeedback,
              fileId: s.fileId,
              createdAt: s.createdAt.toISOString(),
            })),
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorResearchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading research workspace...</div>}>
      <MentorResearchContent />
    </Suspense>
  );
}
