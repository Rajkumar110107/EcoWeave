import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminCoursesClient } from "@/components/admin/admin-courses-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Course Management — EcoWeave Admin",
};

async function AdminCoursesContent() {
  const admin = await requireRole(["ADMIN"], "/admin/courses");

  const [courses, instructors] = await Promise.all([
    prisma.course.findMany({
      include: {
        instructor: { select: { name: true, email: true } },
        modules: { orderBy: { orderIndex: "asc" } },
        lessons: { orderBy: { orderIndex: "asc" } },
        enrollments: { select: { completedAt: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { isActive: true, role: { key: { in: ["MENTOR", "ADMIN"] } } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="LMS Administration"
        title="Course Management"
        description="Create, edit, publish, archive courses, assign instructors, set pricing, and build structured curricula."
      />
      <AdminCoursesClient
        instructors={instructors.map((i) => ({ id: i.id, name: i.name ?? i.email }))}
        courses={courses.map((c) => ({
          id: c.id,
          code: c.code,
          slug: c.slug ?? c.code.toLowerCase(),
          title: c.title,
          category: c.category,
          level: c.level,
          format: c.format,
          durationLabel: c.durationLabel ?? "",
          summary: c.summary,
          description: c.description,
          outcomes: c.outcomes ?? "",
          prerequisites: c.prerequisites ?? "",
          tags: c.tags ?? "",
          isFree: c.isFree,
          priceCents: c.priceCents,
          currency: c.currency,
          enrollmentLimit: c.enrollmentLimit,
          instructorId: c.instructorId,
          instructorName: c.instructor ? c.instructor.name ?? c.instructor.email : null,
          status: c.status,
          enrollmentsCount: c.enrollments.length,
          completedCount: c.enrollments.filter((e) => Boolean(e.completedAt)).length,
          modules: c.modules.map((m) => ({ id: m.id, title: m.title, isDraft: m.isDraft })),
          lessons: c.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            lessonType: l.lessonType,
            moduleId: l.moduleId,
            orderIndex: l.orderIndex,
            isDraft: l.isDraft,
          })),
        }))}
      />
    </AdminShell>
  );
}

export default function AdminCoursesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading courses...</div>}>
      <AdminCoursesContent />
    </Suspense>
  );
}
