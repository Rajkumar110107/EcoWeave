import { Suspense } from "react";
import type { Metadata } from "next";
import { MyCoursesClient } from "@/components/student/my-courses-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Courses — EcoWeave Student Portal",
};

async function MyCoursesView() {
  return (
    <StudentPortalLayout contextPath="/student/my-courses">
      {async (user) => {
        const [courses, enrollments, progressRows] = await Promise.all([
          prisma.course.findMany({
            where: { isPublished: true, status: "PUBLISHED" },
            include: { lessons: { where: { isDraft: false }, select: { id: true } } },
            orderBy: { code: "asc" },
          }),
          prisma.courseEnrollment.findMany({
            where: { studentId: user.id },
            select: { courseId: true, completedAt: true },
          }),
          prisma.lessonProgress.findMany({
            where: { studentId: user.id, isCompleted: true },
            select: { lessonId: true },
          }),
        ]);

        const enrollMap = new Map(enrollments.map((e) => [e.courseId, e]));
        const doneIds = new Set(progressRows.map((p) => p.lessonId));

        return (
          <>
            <StudentPageHeader
              eyebrow="LMS Portal"
              title="My Courses"
              description="Enrol in free courses, purchase paid tracks through verified checkout, and resume your learning."
            />
            <MyCoursesClient
              courses={courses.map((c) => {
                const enroll = enrollMap.get(c.id);
                const total = c.lessons.length;
                const done = c.lessons.filter((l) => doneIds.has(l.id)).length;
                return {
                  id: c.id,
                  slug: c.slug ?? c.code.toLowerCase(),
                  code: c.code,
                  title: c.title,
                  category: c.category,
                  level: c.level,
                  summary: c.summary,
                  isFree: c.isFree,
                  priceCents: c.priceCents,
                  currency: c.currency,
                  enrolled: Boolean(enroll),
                  progressPercent: total > 0 ? Math.round((done / total) * 100) : 0,
                  completed: Boolean(enroll?.completedAt) || (total > 0 && done >= total),
                };
              })}
            />
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentMyCoursesPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <MyCoursesView />
    </Suspense>
  );
}
