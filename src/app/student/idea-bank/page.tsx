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

async function IdeaBankView() {
  return (
    <StudentPortalLayout contextPath="/student/idea-bank">
      {async (user) => {
        const ideas = await prisma.researchIdea.findMany({
          where: { studentId: user.id },
          orderBy: { createdAt: "desc" },
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Innovation Proposals"
              title="Research Idea Bank"
              description="Draft, refine, attach supporting documents, submit ideas for review, and track feedback."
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

export default function StudentIdeaBankPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <IdeaBankView />
    </Suspense>
  );
}
