import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminCompletionsClient } from "@/components/ims/admin-completions-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Completions & Certificates — EcoWeave Admin",
};

async function AdminCompletionsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/completions");

  const records = await prisma.internshipCompletion.findMany({
    include: {
      student: { select: { name: true, email: true } },
      internship: { select: { title: true } },
      evaluation: {
        include: { mentor: { select: { name: true, email: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Completion & Certification"
        title="Internship Completions"
        description="Review mentor evaluations, approve completions, and issue verified internship certificates."
      />
      <AdminCompletionsClient
        items={records.map((r) => ({
          id: r.id,
          studentName: r.student.name ?? "Student",
          studentEmail: r.student.email,
          internshipTitle: r.internship.title,
          status: r.status,
          certificateRef: r.certificateRef,
          approvedAt: r.approvedAt ? r.approvedAt.toISOString() : null,
          evaluation: r.evaluation
            ? {
                technicalScore: r.evaluation.technicalScore,
                communicationScore: r.evaluation.communicationScore,
                reliabilityScore: r.evaluation.reliabilityScore,
                overallSummary: r.evaluation.overallSummary,
                recommendedForCompletion: r.evaluation.recommendedForCompletion,
                mentorName: r.evaluation.mentor.name ?? r.evaluation.mentor.email,
              }
            : null,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminCompletionsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading completions...</div>}>
      <AdminCompletionsContent />
    </Suspense>
  );
}
