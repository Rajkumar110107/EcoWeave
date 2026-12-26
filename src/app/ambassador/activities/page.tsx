import { Suspense } from "react";
import type { Metadata } from "next";
import { AmbassadorActivitiesClient } from "@/components/ambassador/ambassador-activities-client";
import { AmbassadorShell } from "@/components/ambassador/ambassador-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Activities & Tasks — Ambassador Portal",
};

async function ActivitiesContent() {
  const user = await requireRole(["AMBASSADOR"], "/ambassador/activities");
  const tasks = await prisma.ambassadorTask.findMany({
    where: { OR: [{ ambassadorId: user.id }, { ambassadorId: null }] },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AmbassadorShell name={user.name ?? "Ambassador"} email={user.email}>
      <StudentPageHeader
        eyebrow="Campaign Participation"
        title="Activities & Tasks"
        description="Review assigned tasks, submit activity reports with supporting evidence, and track feedback."
      />
      <AmbassadorActivitiesClient
        tasks={tasks.map((t) => ({
          id: t.id,
          title: t.title,
          instructions: t.instructions,
          deliverableSpec: t.deliverableSpec,
          dueDate: t.dueDate ? t.dueDate.toISOString() : null,
          status: t.status,
          submissionNote: t.submissionNote,
          evidenceFileId: t.evidenceFileId,
          adminFeedback: t.adminFeedback,
        }))}
      />
    </AmbassadorShell>
  );
}

export default function AmbassadorActivitiesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading activities...</div>}>
      <ActivitiesContent />
    </Suspense>
  );
}
