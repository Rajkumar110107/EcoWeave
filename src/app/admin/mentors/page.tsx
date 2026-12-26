import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminMentorsClient } from "@/components/admin/admin-mentors-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Mentor Management — EcoWeave Admin",
};

async function AdminMentorsContent() {
  const admin = await requireRole(["ADMIN"], "/admin/mentors");

  const mentors = await prisma.user.findMany({
    where: { role: { key: "MENTOR" } },
    select: {
      id: true,
      name: true,
      email: true,
      approvalStatus: true,
      isVerifiedAccount: true,
      availabilityStatus: true,
      profile: {
        select: {
          qualification: true,
          institution: true,
          areasOfExpertise: true,
          researchExperience: true,
        },
      },
      _count: {
        select: {
          mentorAssignments: true,
          internshipMentorLinks: true,
          evaluationsGiven: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Mentorship Oversight"
        title="Mentor Management"
        description="Verify qualifications, approve or reject mentor accounts, and monitor workload and evaluation activity."
      />
      <AdminMentorsClient
        mentors={mentors.map((m) => ({
          id: m.id,
          name: m.name ?? m.email,
          email: m.email,
          qualification: m.profile?.qualification ?? "",
          institution: m.profile?.institution ?? "",
          areasOfExpertise: m.profile?.areasOfExpertise ?? "",
          researchExperience: m.profile?.researchExperience ?? "",
          availabilityStatus: m.availabilityStatus ?? "Standard",
          approvalStatus: m.approvalStatus,
          isVerifiedAccount: m.isVerifiedAccount,
          assignedStudents: m._count.mentorAssignments,
          linkedInternships: m._count.internshipMentorLinks,
          evaluationsCount: m._count.evaluationsGiven,
        }))}
      />
    </AdminShell>
  );
}

export default function AdminMentorsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading mentors...</div>}>
      <AdminMentorsContent />
    </Suspense>
  );
}
