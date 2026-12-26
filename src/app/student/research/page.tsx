import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { StudentResearchClient } from "@/components/student/student-research-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Research Hub — EcoWeave Student Portal",
};

async function ResearchView() {
  return (
    <StudentPortalLayout contextPath="/student/research">
      {async (user) => {
        const [projects, requests, submissions, tasks] = await Promise.all([
          prisma.researchProject.findMany({
            where: {
              OR: [
                { isOpen: true, status: "PUBLISHED" },
                { requests: { some: { studentId: user.id } } },
              ],
            },
            include: {
              mentor: { select: { name: true } },
              milestones: { orderBy: { orderIndex: "asc" } },
            },
            orderBy: { createdAt: "desc" },
          }),
          prisma.researchJoinRequest.findMany({
            where: { studentId: user.id },
            select: { researchId: true, status: true },
          }),
          prisma.researchSubmission.findMany({
            where: { studentId: user.id },
            orderBy: { createdAt: "desc" },
          }),
          prisma.researchTask.findMany({
            where: { OR: [{ studentId: user.id }, { studentId: null }] },
            orderBy: { createdAt: "desc" },
          }),
        ]);

        const statusMap = new Map(requests.map((r) => [r.researchId, r.status]));

        return (
          <>
            <StudentPageHeader
              eyebrow="Interdisciplinary Inquiry"
              title="Research Hub"
              description="Browse opportunities, request participation, view milestones and tasks, upload progress reports, and review mentor feedback."
              actions={
                <Link
                  href="/student/idea-bank"
                  className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  Open Idea Bank
                </Link>
              }
            />

            {projects.length === 0 ? (
              <StudentEmptyState
                icon={<FlaskConical className="h-5 w-5" />}
                title="No research projects open right now"
                description="Once administrators publish research projects, they will appear here for participation."
              />
            ) : (
              <StudentResearchClient
                projects={projects.map((p) => {
                  const joinStatus = statusMap.get(p.id) ?? null;
                  return {
                    id: p.id,
                    title: p.title,
                    domain: p.domain,
                    summary: p.summary,
                    objectives: p.objectives,
                    eligibility: p.eligibility,
                    durationLabel: p.durationLabel,
                    mentorName: p.mentor?.name ?? null,
                    joinStatus,
                    milestones: p.milestones.map((m) => ({
                      id: m.id,
                      title: m.title,
                      dueDate: m.dueDate ? m.dueDate.toISOString() : null,
                      status: m.status,
                    })),
                    submissions:
                      joinStatus === "APPROVED"
                        ? submissions
                            .filter((s) => s.researchId === p.id)
                            .map((s) => ({
                              id: s.id,
                              title: s.title,
                              version: s.version,
                              status: s.status,
                              mentorFeedback: s.mentorFeedback,
                              fileId: s.fileId,
                              createdAt: s.createdAt.toISOString(),
                            }))
                        : [],
                    tasks:
                      joinStatus === "APPROVED"
                        ? tasks
                            .filter((t) => t.researchId === p.id)
                            .map((t) => ({
                              id: t.id,
                              title: t.title,
                              description: t.description,
                              dueDate: t.dueDate ? t.dueDate.toISOString() : null,
                              status: t.status,
                            }))
                        : [],
                  };
                })}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentResearchPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <ResearchView />
    </Suspense>
  );
}
