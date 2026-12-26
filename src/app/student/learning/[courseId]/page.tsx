import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { CoursePlayerClient } from "@/components/student/course-player-client";
import {
  StudentLoadingFallback,
  StudentPortalLayout,
} from "@/components/student/student-layout-server";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Learning Workspace — EcoWeave Student Portal",
};

async function CoursePlayerContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ courseId: string }>;
}) {
  const { courseId } = await paramsPromise;
  return (
    <StudentPortalLayout contextPath={`/student/learning/${courseId}`}>
      {async (user) => {
        const enrollment = await prisma.courseEnrollment.findUnique({
          where: {
            studentId_courseId: { studentId: user.id, courseId },
          },
          include: {
            course: {
              include: {
                lessons: { where: { isDraft: false }, orderBy: { orderIndex: "asc" } },
                resources: true,
                announcements: { orderBy: { createdAt: "desc" }, take: 5 },
              },
            },
          },
        });

        if (!enrollment) {
          const exists = await prisma.course.findUnique({
            where: { id: courseId },
            select: { id: true },
          });
          if (!exists) notFound();
          redirect("/student/my-courses");
        }

        const progressRows = await prisma.lessonProgress.findMany({
          where: { studentId: user.id, isCompleted: true },
          select: { lessonId: true },
        });
        const doneIds = new Set(progressRows.map((p) => p.lessonId));

        return (
          <CoursePlayerClient
            courseTitle={enrollment.course.title}
            courseCode={enrollment.course.code}
            lessons={enrollment.course.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              lessonType: l.lessonType,
              durationMinutes: l.durationMinutes,
              content: l.content,
              videoUrl: l.videoUrl,
              resourceUrl: l.resourceUrl,
              completed: doneIds.has(l.id),
            }))}
            resources={enrollment.course.resources.map((r) => ({
              id: r.id,
              title: r.title,
              fileUrl: r.fileUrl,
            }))}
            announcements={enrollment.course.announcements.map((a) => ({
              id: a.id,
              title: a.title,
              body: a.body,
            }))}
          />
        );
      }}
    </StudentPortalLayout>
  );
}

export default function StudentLearningCoursePage(props: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense fallback={<StudentLoadingFallback />}>
      <CoursePlayerContent paramsPromise={props.params} />
    </Suspense>
  );
}
