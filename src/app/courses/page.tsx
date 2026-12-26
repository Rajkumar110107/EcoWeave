import { Suspense } from "react";
import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { CoursesPageContent } from "@/components/pages/courses-page-content";
import {
  LmsCoursesCatalogue,
  type PublicCourseCardDTO,
} from "@/components/pages/lms-courses-catalogue";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Online Courses — EcoWeave Technologies",
  description:
    "Browse published EcoWeave Technologies online courses, filter by category and difficulty, inspect curriculum details, and enroll.",
};

async function LiveCatalogueBlock() {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  let courses: PublicCourseCardDTO[] = [];
  try {
    const dbCourses = await prisma.course.findMany({
      where: { isPublished: true, status: "PUBLISHED" },
      include: {
        instructor: { select: { name: true } },
        _count: { select: { lessons: true, enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    courses = dbCourses.map((c) => ({
      id: c.id,
      slug: c.slug ?? c.code.toLowerCase(),
      code: c.code,
      title: c.title,
      category: c.category,
      subject: c.subject,
      thumbnailUrl: c.thumbnailUrl,
      level: c.level,
      format: c.format,
      durationLabel: c.durationLabel,
      summary: c.summary,
      instructorName: c.instructor?.name ?? null,
      isFree: c.isFree,
      priceCents: c.priceCents,
      currency: c.currency,
      lessonsCount: c._count.lessons,
      enrollmentsCount: c._count.enrollments,
      enrollmentLimit: c.enrollmentLimit,
      createdAt: c.createdAt.toISOString(),
    }));
  } catch {
    // Database not configured yet — fall back to static curriculum overview below
    courses = [];
  }

  if (courses.length === 0) return null;

  return <LmsCoursesCatalogue courses={courses} />;
}

export default function CoursesPage() {
  return (
    <PageFrame>
      <Suspense fallback={null}>
        <LiveCatalogueBlock />
      </Suspense>
      <CoursesPageContent />
    </PageFrame>
  );
}
