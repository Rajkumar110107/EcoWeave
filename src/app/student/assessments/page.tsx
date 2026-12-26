import { Suspense } from "react";
import type { Metadata } from "next";
import { ClipboardCheck } from "lucide-react";
import { AssessmentsClient } from "@/components/student/assessments-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Assessments — EcoWeave Student Portal",
};

type RawQ = {
  id: string;
  type?: "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";
  prompt: string;
  options?: string[];
};

async function AssessmentsView() {
  return (
    <StudentPortalLayout contextPath="/student/assessments">
      {async (user) => {
        const enrollments = await prisma.courseEnrollment.findMany({
          where: { studentId: user.id },
          include: {
            course: {
              include: {
                assessments: true,
              },
            },
          },
        });

        const attempts = await prisma.assessmentAttempt.findMany({
          where: { studentId: user.id },
          orderBy: { attemptedAt: "desc" },
        });

        const items = enrollments.flatMap((e) =>
          e.course.assessments.map((quiz) => {
            const matching = attempts.filter((a) => a.assessmentId === quiz.id);
            const latest = matching[0];
            const rawQuestions = Array.isArray(quiz.questions)
              ? (quiz.questions as unknown as RawQ[])
              : [];

            // Strictly strip answer keys before sending to client!
            return {
              id: quiz.id,
              courseTitle: e.course.title,
              title: quiz.title,
              description: quiz.description,
              passingScore: quiz.passingScore,
              attemptLimit: quiz.attemptLimit,
              attemptsUsed: matching.length,
              dueDate: quiz.dueDate ? quiz.dueDate.toISOString() : null,
              questions: rawQuestions.map((q) => ({
                id: q.id,
                type: q.type ?? "MCQ",
                prompt: q.prompt,
                options: q.options ?? [],
              })),
              latestAttempt: latest
                ? {
                    scorePercent: latest.scorePercent,
                    finalScorePercent: latest.finalScorePercent,
                    needsManualGrading: latest.needsManualGrading,
                    passed: latest.passed,
                    instructorFeedback: latest.instructorFeedback,
                  }
                : null,
            };
          })
        );

        return (
          <>
            <StudentPageHeader
              eyebrow="Evaluations"
              title="Assessments & Quizzes"
              description="Complete objective quizzes and short-answer assessments across your enrolled courses. Answer keys remain strictly server-side."
            />

            {items.length === 0 ? (
              <StudentEmptyState
                icon={<ClipboardCheck className="h-5 w-5" />}
                title="No assessments available yet"
                description="Enroll in a course with checkpoint quizzes or assessments to attempt them here."
                actionLabel="Explore Courses"
                actionHref="/student/my-courses"
              />
            ) : (
              <AssessmentsClient assessments={items} />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentAssessmentsPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <AssessmentsView />
    </Suspense>
  );
}
