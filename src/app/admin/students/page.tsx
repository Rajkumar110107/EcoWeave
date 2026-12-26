import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminStudentsClient } from "@/components/admin/admin-students-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Student Management — EcoWeave Admin",
};

async function AdminStudentsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/students");

  const students = await prisma.user.findMany({
    where: { role: { key: "STUDENT" } },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      isSuspended: true,
      profile: {
        select: {
          college: true,
          department: true,
          degree: true,
          academicYear: true,
          skills: true,
        },
      },
      _count: {
        select: {
          internshipApplications: true,
          courseEnrollments: true,
          issuedDocuments: true,
        },
      },
      issuedDocuments: {
        where: {
          type: { in: ["COURSE_CERTIFICATE", "INTERNSHIP_CERTIFICATE"] },
          isApproved: true,
        },
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Learner Directory"
        title="Student Management"
        description="Inspect academic records, skills, applications, course enrolments, documents, certificates, and export authorized CSV summaries."
      />
      <AdminStudentsClient
        students={students.map((s) => ({
          id: s.id,
          name: s.name ?? "",
          email: s.email,
          college: s.profile?.college ?? "",
          department: s.profile?.department ?? "",
          degree: s.profile?.degree ?? "",
          academicYear: s.profile?.academicYear ?? "",
          skills: s.profile?.skills ?? "",
          emailVerified: Boolean(s.emailVerified),
          isSuspended: s.isSuspended,
          applications: s._count.internshipApplications,
          courses: s._count.courseEnrollments,
          documents: s._count.issuedDocuments,
          certificates: s.issuedDocuments.length,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminStudentsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading students...</div>}>
      <AdminStudentsContent />
    </Suspense>
  );
}
