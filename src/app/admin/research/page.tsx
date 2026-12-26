import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminResearchClient } from "@/components/admin/admin-research-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Research Management — EcoWeave Admin",
};

async function AdminResearchContent() {
  const admin = await requireRole(["ADMIN"], "/admin/research");

  const [projects, requests, publications, mentors] = await Promise.all([
    prisma.researchProject.findMany({
      include: {
        mentor: { select: { name: true, email: true } },
        requests: { select: { status: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.researchJoinRequest.findMany({
      include: {
        student: { select: { name: true, email: true } },
        research: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.researchPublication.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { key: "MENTOR" } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Research & Innovation"
        title="Research Hub Management"
        description="Create and publish research projects, assign mentors, approve participation requests, and curate approved publications."
      />
      <AdminResearchClient
        projects={projects.map((p) => ({
          id: p.id,
          title: p.title,
          domain: p.domain,
          summary: p.summary,
          status: p.status,
          isPublic: p.isPublic,
          isOpen: p.isOpen,
          durationLabel: p.durationLabel,
          participantLimit: p.participantLimit,
          mentorName: p.mentor?.name ?? null,
          mentorId: p.mentorId,
          approvedCount: p.requests.filter((r) => r.status === "APPROVED").length,
          requestsCount: p.requests.length,
        }))}
        requests={requests.map((r) => ({
          id: r.id,
          studentName: r.student.name ?? r.student.email,
          studentEmail: r.student.email,
          projectTitle: r.research.title,
          statement: r.statement,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        }))}
        publications={publications.map((pub) => ({
          id: pub.id,
          title: pub.title,
          authors: pub.authors,
          domain: pub.domain,
          doi: pub.doi,
          externalUrl: pub.externalUrl,
          isPublic: pub.isPublic,
          publishedDate: pub.publishedDate ? pub.publishedDate.toISOString() : null,
          hasFile: Boolean(pub.fileId),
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

export default function AdminResearchPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading research hub...</div>}>
      <AdminResearchContent />
    </Suspense>
  );
}
