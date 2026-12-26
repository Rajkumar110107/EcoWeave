import { Suspense } from "react";
import type { Metadata } from "next";
import { ClipboardCheck } from "lucide-react";
import { MentorShell } from "@/components/ims/mentor-shell";
import { MentorEvaluationsClient } from "@/components/mentor/mentor-evaluations-client";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Student Evaluations — EcoWeave Mentor Portal",
};

async function MentorEvaluationsContent() {
  const mentor = await requireRole(["MENTOR"], "/mentor/evaluations");

  const assignments = await prisma.mentorAssignment.findMany({
    where: { mentorId: mentor.id },
    include: {
      student: { select: { name: true, email: true } },
      internship: { select: { title: true } },
      evaluation: true,
    },
  });

  return (
    <MentorShell mentorName={mentor.name ?? "Mentor"} mentorEmail={mentor.email}>
      <StudentPageHeader
        eyebrow="Performance"
        title="Student Evaluations"
        description="Assess technical skills, communication, reliability, teamwork, problem-solving, and initiative, then forward final evaluations for administrator approval."
      />
      {assignments.length === 0 ? (
        <StudentEmptyState
          icon={<ClipboardCheck className="h-5 w-5" />}
          title="No students available to evaluate"
          description="Evaluations open once students are assigned to you."
        />
      ) : (
        <MentorEvaluationsClient
          targets={assignments.map((a) => ({
            assignmentId: a.id,
            studentName: a.student.name ?? a.student.email,
            internshipTitle: a.internship.title,
            existing: a.evaluation
              ? {
                  technicalScore: a.evaluation.technicalScore,
                  communicationScore: a.evaluation.communicationScore,
                  reliabilityScore: a.evaluation.reliabilityScore,
                  teamworkScore: a.evaluation.teamworkScore,
                  problemSolvingScore: a.evaluation.problemSolvingScore,
                  initiativeScore: a.evaluation.initiativeScore,
                  strengths: a.evaluation.strengths ?? "",
                  improvementAreas: a.evaluation.improvementAreas ?? "",
                  overallSummary: a.evaluation.overallSummary,
                  recommendedForCompletion: a.evaluation.recommendedForCompletion,
                }
              : null,
          }))}
        />
      )}
    </MentorShell>
  );
}

export default function MentorEvaluationsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading evaluations...</div>}>
      <MentorEvaluationsContent />
    </Suspense>
  );
}
