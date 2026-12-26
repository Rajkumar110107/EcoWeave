import { Suspense } from "react";
import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import {
  MyInternshipWorkspace,
  type StudentInternshipWorkspaceDTO,
} from "@/components/student/my-internship-workspace";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import {
  StudentEmptyState,
  StudentPageHeader,
} from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Internship — EcoWeave Student Portal",
};

async function MyInternshipView() {
  return (
    <StudentPortalLayout contextPath="/student/my-internship">
      {async (user) => {
        const selected = await prisma.internshipApplication.findMany({
          where: { studentId: user.id, status: "SELECTED" },
          include: {
            internship: {
              include: {
                milestones: {
                  where: {
                    OR: [{ studentId: null }, { studentId: user.id }],
                  },
                  orderBy: { orderIndex: "asc" },
                },
                tasks: {
                  where: {
                    OR: [{ studentId: null }, { studentId: user.id }],
                  },
                  include: {
                    submissions: {
                      where: { studentId: user.id },
                      include: {
                        feedback: { orderBy: { createdAt: "desc" } },
                      },
                      orderBy: { version: "desc" },
                    },
                  },
                  orderBy: { createdAt: "asc" },
                },
              },
            },
            assignment: {
              include: {
                mentor: {
                  select: {
                    name: true,
                    email: true,
                    profile: {
                      select: { qualification: true, institution: true },
                    },
                  },
                },
              },
            },
            completion: {
              select: { status: true, certificateRef: true },
            },
          },
          orderBy: { updatedAt: "desc" },
        });

        const dto: StudentInternshipWorkspaceDTO[] = selected.map((item) => {
          const totalTasks = item.internship.tasks.length;
          const approvedTasks = item.internship.tasks.filter(
            (t) => t.status === "APPROVED"
          ).length;
          const progressPercent =
            item.completion?.status === "APPROVED"
              ? 100
              : totalTasks > 0
                ? Math.round((approvedTasks / totalTasks) * 100)
                : 0;

          return {
            applicationId: item.id,
            internshipTitle: item.internship.title,
            domain: item.internship.domain,
            description: item.internship.description,
            durationLabel: item.internship.durationLabel,
            mode: item.internship.mode,
            location: item.internship.location,
            isPaid: item.internship.isPaid,
            stipendAmountCents: item.internship.stipendAmountCents,
            stipendCurrency: item.internship.stipendCurrency,
            requiredDocuments: item.internship.requiredDocuments,
            selectedAt: item.updatedAt.toISOString(),
            mentor: item.assignment
              ? {
                  name: item.assignment.mentor.name ?? item.assignment.mentor.email,
                  email: item.assignment.mentor.email,
                  qualification: item.assignment.mentor.profile?.qualification ?? null,
                  institution: item.assignment.mentor.profile?.institution ?? null,
                }
              : null,
            completionStatus: item.completion?.status ?? "IN_PROGRESS",
            certificateRef: item.completion?.certificateRef ?? null,
            progressPercent,
            milestones: item.internship.milestones.map((m) => ({
              id: m.id,
              title: m.title,
              dueDate: m.dueDate ? m.dueDate.toISOString() : null,
              status: m.status,
            })),
            tasks: item.internship.tasks.map((t) => ({
              id: t.id,
              title: t.title,
              description: t.description,
              dueDate: t.dueDate ? t.dueDate.toISOString() : null,
              status: t.status,
              submissions: t.submissions.map((s) => ({
                id: s.id,
                version: s.version,
                notes: s.notes,
                deliverableUrl: s.deliverableUrl,
                fileId: s.fileId,
                status: s.status,
                submittedAt: s.submittedAt.toISOString(),
                feedback: s.feedback.map((fb) => ({
                  id: fb.id,
                  content: fb.content,
                  performanceNote: fb.performanceNote,
                  attendanceStatus: fb.attendanceStatus,
                  createdAt: fb.createdAt.toISOString(),
                })),
              })),
            })),
          };
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Internship Workspace"
              title="My Internship"
              description="Access your mentor details, tasks, milestones, deliverable submissions, feedback, and completion status."
            />

            {dto.length === 0 ? (
              <StudentEmptyState
                icon={<Briefcase className="h-5 w-5" />}
                title="No active internship yet"
                description="Once an internship application is approved and marked Selected, your complete workspace will appear here."
                actionLabel="View My Applications"
                actionHref="/student/applications"
              />
            ) : (
              <MyInternshipWorkspace placements={dto} />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function MyInternshipPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <MyInternshipView />
    </Suspense>
  );
}
