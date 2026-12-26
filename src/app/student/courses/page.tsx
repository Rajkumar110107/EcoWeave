import { Suspense } from "react";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { CoursesCatalogClient } from "@/components/student/courses-catalog-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { StudentEmptyState, StudentPageHeader } from "@/components/student/student-ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Online Courses — EcoWeave Student Portal",
};

async function CoursesView() {
  return (
    <StudentPortalLayout contextPath="/student/courses">
      {async (user) => {
        const [courses, enrollments] = await Promise.all([
          prisma.course.findMany({
            where: { isPublished: true },
            include: { _count: { select: { lessons: true } } },
            orderBy: { code: "asc" },
          }),
          prisma.courseEnrollment.findMany({
            where: { studentId: user.id },
            select: { courseId: true },
          }),
        ]);

        const enrolledIds = new Set(enrollments.map((e) => e.courseId));

        return (
          <>
            <StudentPageHeader
              eyebrow="Online Learning"
              title="Course Catalogue"
              description="Enroll in published EcoWeave courses to unlock lessons, resources, assignments, and checkpoint assessments."
            />

            {courses.length === 0 ? (
              <StudentEmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title="No courses published yet"
                description="Run prisma/seed-student-catalog.ts to load the initial EcoWeave course catalogue."
              />
            ) : (
              <CoursesCatalogClient
                courses={courses.map((c) => ({
                  id: c.id,
                  code: c.code,
                  title: c.title,
                  category: c.category,
                  level: c.level,
                  format: c.format,
                  summary: c.summary,
                  lessonCount: c._count.lessons,
                  enrolled: enrolledIds.has(c.id),
                }))}
              />
            )}
          </>
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentCoursesPage() {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <CoursesView />
    </Suspense>
  );
}
