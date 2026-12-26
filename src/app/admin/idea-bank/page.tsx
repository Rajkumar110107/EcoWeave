import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminIdeaBankClient } from "@/components/admin/admin-idea-bank-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Idea Bank Review — EcoWeave Admin",
};

async function AdminIdeaBankContent() {
  const admin = await requireRole(["ADMIN"], "/admin/idea-bank");

  const ideas = await prisma.researchIdea.findMany({
    where: { status: { not: "DRAFT" } },
    include: { student: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Innovation Review"
        title="Research Idea Bank"
        description="Review, categorize, request revisions, approve, or archive student innovation submissions."
      />
      <AdminIdeaBankClient
        ideas={ideas.map((i) => ({
          id: i.id,
          studentName: i.student.name ?? i.student.email,
          studentEmail: i.student.email,
          title: i.title,
          domain: i.domain,
          category: i.category,
          problemStatement: i.problemStatement,
          proposedSolution: i.proposedSolution,
          summary: i.summary,
          status: i.status,
          reviewNote: i.reviewNote,
          fileId: i.fileId,
          createdAt: i.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminIdeaBankPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading idea bank...</div>}>
      <AdminIdeaBankContent />
    </Suspense>
  );
}
