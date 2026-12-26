import { Suspense } from "react";
import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { ProjectsClient } from "@/components/student/projects-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Projects — EcoWeave Student Portal",
};

async function ProjectsView() {
  return (
    <StudentPortalLayout contextPath="/student/projects">
      {async (user) => {
        const projects = await prisma.studentProject.findMany({
          where: { studentId: user.id },
          include: {
            mentor: { select: { name: true } },
            milestones: { orderBy: { orderIndex: "asc" } },
            submissions: { orderBy: { version: "desc" } },
          },
          orderBy: { createdAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Applied Execution"
              title="My Projects"
              description="Track assigned project milestones, upload deliverables, review mentor feedback, and resubmit revised work."
            />

            {projects.length === 0 ? (
              <StudentEmptyState
                icon={<FolderKanban className="h-5 w-5" />}
                title="No projects assigned yet"
                description="Once a mentor assigns an internship or cohort project to your account, milestones and deliverable submissions will appear here."
                actionLabel="Browse Internships"
                actionHref="/student/internships"
              />
            ) : (
              <ProjectsClient
                projects={projects.map((p) => ({
                  id: p.id,
                  title: p.title,
                  domain: p.domain,
                  description: p.description,
                  status: p.status,
                  dueDate: p.dueDate ? p.dueDate.toISOString() : null,
                  mentorName: p.mentor?.name ?? null,
                  milestones: p.milestones.map((m) => ({
                    id: m.id,
                    title: m.title,
                    dueDate: m.dueDate ? m.dueDate.toISOString() : null,
                    status: m.status,
                  })),
                  submissions: p.submissions.map((s) => ({
                    id: s.id,
                    version: s.version,
                    notes: s.notes,
                    deliverableUrl: s.deliverableUrl,
                    fileId: s.fileId,
                    mentorFeedback: s.mentorFeedback,
                    submittedAt: s.submittedAt.toISOString(),
                  })),
                }))}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentProjectsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <ProjectsView />
    </Suspense>
  );
}
