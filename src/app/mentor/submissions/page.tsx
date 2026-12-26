import { Suspense } from "react";
import type { Metadata } from "next";
import { FileCheck2 } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorSubmissionsClient } from "@/components/mentor/mentor-submissions-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Submissions Review — EcoWeave Mentor Portal",
};

async function MentorSubmissionsContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/submissions");

  const submissions = await prisma.internshipSubmission.findMany({
    where: {
      task: {
        mentorId: mentor.id,
      },
    },
    include: {
      student: { select: { name: true, email: true } },
      task: {
        select: {
          title: true,
          internship: { select: { title: true } },
        },
      },
      feedback: {
        orderBy: { createdAt: "desc" },
        select: { id: true, content: true, createdAt: true },
      },
    },
    orderBy: [{ status: "asc" }, { submittedAt: "desc" }],
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Work Review"
        title="Submission Review"
        description="Review student deliverables, open uploaded files securely, approve work, or request revisions."
      />
      {submissions.length === 0 ? (
        <StudentEmptyState
          icon={<FileCheck2 className="h-5 w-5" />}
          title="No submissions yet"
          description="Deliverables submitted by your assigned students will appear here for review."
        />
      ) : (
        <MentorSubmissionsClient
          submissions={submissions.map((s) => ({
            id: s.id,
            taskTitle: s.task.title,
            internshipTitle: s.task.internship.title,
            studentName: s.student.name ?? s.student.email,
            studentEmail: s.student.email,
            version: s.version,
            notes: s.notes,
            deliverableUrl: s.deliverableUrl,
            fileId: s.fileId,
            status: s.status,
            submittedAt: s.submittedAt.toISOString(),
            reviewedAt: s.reviewedAt ? s.reviewedAt.toISOString() : null,
            feedbackHistory: s.feedback.map((f) => ({
              id: f.id,
              content: f.content,
              createdAt: f.createdAt.toISOString(),
            })),
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorSubmissionsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading submissions...</div>}>
      <MentorSubmissionsContent />
    </Suspense>
  );
}
