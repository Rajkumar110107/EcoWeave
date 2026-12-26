import { Suspense } from "react";
import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import {
  LearningWorkspace,
  type LearningCourseDTO,
} from "@/components/student/learning-workspace";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Learning — EcoWeave Student Portal",
};

type SafeQuestion = { id: string; prompt: string; options: string[] };

async function LearningView() {
  return (
    <StudentPortalLayout contextPath="/student/learning">
      {async (user) => {
        const enrollments = await prisma.courseEnrollment.findMany({
          where: { studentId: user.id },
          include: {
            course: {
              include: {
                lessons: { orderBy: { orderIndex: "asc" } },
                resources: true,
                assignments: true,
                assessments: true,
              },
            },
          },
          orderBy: { enrolledAt: "desc" },
        });

        const [progressRows, assignmentRows, attemptRows] = await Promise.all([
          prisma.lessonProgress.findMany({
            where: { studentId: user.id, isCompleted: true },
            select: { lessonId: true },
          }),
          prisma.assignmentSubmission.findMany({
            where: { studentId: user.id },
            select: { assignmentId: true, status: true, feedback: true },
          }),
          prisma.assessmentAttempt.findMany({
            where: { studentId: user.id },
            orderBy: { attemptedAt: "desc" },
            select: { assessmentId: true, scorePercent: true, passed: true },
          }),
        ]);

        const completedIds = new Set(progressRows.map((p) => p.lessonId));
        const assignmentMap = new Map(
          assignmentRows.map((a) => [a.assignmentId, a])
        );
        const latestAttemptMap = new Map<
          string,
          { scorePercent: number; passed: boolean }
        >();
        for (const row of attemptRows) {
          if (!latestAttemptMap.has(row.assessmentId)) {
            latestAttemptMap.set(row.assessmentId, {
              scorePercent: row.scorePercent,
              passed: row.passed,
            });
          }
        }

        const dto: LearningCourseDTO[] = enrollments.map((e) => {
          const total = e.course.lessons.length;
          const done = e.course.lessons.filter((l) =>
            completedIds.has(l.id)
          ).length;

          return {
            id: e.course.id,
            code: e.course.code,
            title: e.course.title,
            progressPercent: total > 0 ? Math.round((done / total) * 100) : 0,
            lessons: e.course.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              durationMinutes: l.durationMinutes,
              content: l.content,
              completed: completedIds.has(l.id),
            })),
            resources: e.course.resources.map((r) => ({
              id: r.id,
              title: r.title,
              description: r.description,
              fileUrl: r.fileUrl,
            })),
            assignments: e.course.assignments.map((a) => ({
              id: a.id,
              title: a.title,
              instructions: a.instructions,
              submissionStatus: assignmentMap.get(a.id)?.status ?? null,
              feedback: assignmentMap.get(a.id)?.feedback ?? null,
            })),
            // Strip correctIndex before passing assessment questions to the client!
            assessments: e.course.assessments.map((q) => {
              const raw = Array.isArray(q.questions)
                ? (q.questions as unknown as Array<SafeQuestion & { correctIndex?: number }>)
                : [];
              return {
                id: q.id,
                title: q.title,
                description: q.description,
                passingScore: q.passingScore,
                questions: raw.map((item) => ({
                  id: item.id,
                  prompt: item.prompt,
                  options: item.options,
                })),
                latestAttempt: latestAttemptMap.get(q.id) ?? null,
              };
            }),
          };
        });

        return (
          <>
            <StudentPageHeader
              eyebrow="Active Study"
              title="My Learning"
              description="Complete lessons, submit assignments, and attempt course assessments. Answer keys remain strictly server-side."
            />

            {dto.length === 0 ? (
              <StudentEmptyState
                icon={<GraduationCap className="h-5 w-5" />}
                title="You are not enrolled in any courses yet"
                description="Visit Online Courses to enroll in a structured EcoWeave track and unlock lessons and assessments."
                actionLabel="Browse Online Courses"
                actionHref="/student/courses"
              />
            ) : (
              <LearningWorkspace courses={dto} />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentLearningPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <LearningView />
    </Suspense>
  );
}
