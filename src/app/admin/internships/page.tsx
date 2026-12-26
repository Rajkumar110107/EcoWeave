import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminInternshipsClient } from "@/components/ims/admin-internships-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { parseQuestionsArray } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Manage Internships — EcoWeave Admin",
};

async function AdminInternshipsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/internships");

  const [internships, mentors] = await Promise.all([
    prisma.internship.findMany({
      include: {
        mentors: {
          include: { mentor: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { applications: true, assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { isActive: true, role: { key: "MENTOR" } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Administration"
        title="Internship Management"
        description="Create, edit, publish, archive, configure stipends and questions, and assign mentors."
      />
      <AdminInternshipsClient
        internships={internships.map((i) => ({
          id: i.id,
          title: i.title,
          domain: i.domain,
          summary: i.summary,
          description: i.description,
          eligibility: i.eligibility,
          requiredSkills: i.requiredSkills ?? "",
          durationLabel: i.durationLabel,
          mode: i.mode,
          location: i.location ?? "",
          openings: i.openings,
          isPaid: i.isPaid,
          stipendAmountCents: i.stipendAmountCents,
          stipendCurrency: i.stipendCurrency,
          deadline: i.deadline ? i.deadline.toISOString() : "",
          applicationQuestions: parseQuestionsArray(i.applicationQuestions),
          requiredDocuments: i.requiredDocuments ?? "",
          status: i.status,
          createdAt: i.createdAt.toISOString(),
          applicationsCount: i._count.applications,
          assignmentsCount: i._count.assignments,
          mentorIds: i.mentors.map((m) => m.mentor.id),
          mentorNames: i.mentors.map((m) => m.mentor.name ?? m.mentor.email),
        }))}
        mentors={mentors.map((m) => ({
          id: m.id,
          name: m.name ?? m.email,
          email: m.email,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminInternshipsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading internships...</div>}>
      <AdminInternshipsContent />
    </Suspense>
  );
}
