import { Suspense } from "react";
import type { Metadata } from "next";
import { StudentIdeaBankClient } from "@/components/student/student-idea-bank-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Idea Bank — EcoWeave Student Portal",
};

async function IdeasView() {
  return (
    <StudentPortalLayout contextPath="/student/ideas">
      {async (user) => {
        const ideas = await prisma.researchIdea.findMany({
          where: { studentId: user.id },
          orderBy: { createdAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Innovation Proposals"
              title="Idea Bank"
              description="Document, save drafts, attach supporting documents, and submit research concepts for review."
            />
            <StudentIdeaBankClient
              ideas={ideas.map((i) => ({
                id: i.id,
                title: i.title,
                domain: i.domain,
                category: i.category,
                problemStatement: i.problemStatement,
                proposedSolution: i.proposedSolution,
                summary: i.summary,
                methodology: i.methodology,
                fileId: i.fileId,
                status: i.status,
                reviewNote: i.reviewNote,
                createdAt: i.createdAt.toISOString(),
              }))}
            />
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentIdeasPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <IdeasView />
    </Suspense>
  );
}
