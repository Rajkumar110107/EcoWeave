import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminApplicationsClient } from "@/components/ims/admin-applications-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Applications — EcoWeave Admin",
};

async function AdminApplicationsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/applications");

  const [applications, internships] = await Promise.all([
    prisma.internshipApplication.findMany({
      include: {
        internship: { select: { id: true, title: true, domain: true } },
        student: {
          select: {
            name: true,
            email: true,
            profile: {
              select: {
                college: true,
                department: true,
                degree: true,
                academicYear: true,
                skills: true,
              },
            },
          },
        },
        statusHistory: {
          include: { changedBy: { select: { name: true, email: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { submittedAt: "desc" },
    }),
    prisma.internship.findMany({
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Review Workflow"
        title="Application Management"
        description="Filter, review uploaded documents, record internal notes, request additional info, maintain status history, and export CSV records."
      />
      <AdminApplicationsClient
        internships={internships}
        applications={applications.map((a) => ({
          id: a.id,
          internshipId: a.internship.id,
          internshipTitle: a.internship.title,
          domain: a.internship.domain,
          studentName: a.student.name ?? "Student",
          studentEmail: a.student.email,
          college: a.student.profile?.college ?? "",
          department: a.student.profile?.department ?? "",
          degree: a.student.profile?.degree ?? "",
          academicYear: a.student.profile?.academicYear ?? "",
          skills: a.student.profile?.skills ?? "",
          status: a.status,
          coverNote: a.coverNote ?? "",
          answers:
            a.answers && typeof a.answers === "object" && !Array.isArray(a.answers)
              ? (a.answers as Record<string, string>)
              : {},
          resumeFileId: a.resumeFileId,
          decisionNote: a.decisionNote ?? "",
          internalNotes: a.internalNotes ?? "",
          infoRequested: a.infoRequested,
          infoRequestMessage: a.infoRequestMessage ?? "",
          submittedAt: a.submittedAt.toISOString(),
          history: a.statusHistory.map((h) => ({
            id: h.id,
            fromStatus: h.fromStatus,
            toStatus: h.toStatus,
            changedByName: h.changedBy.name ?? h.changedBy.email,
            note: h.note,
            createdAt: h.createdAt.toISOString(),
          })),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminApplicationsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading applications...</div>}>
      <AdminApplicationsContent />
    </Suspense>
  );
}
