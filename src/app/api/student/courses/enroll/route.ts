import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import {
  createStudentNotification,
  recordStudentActivity,
} from "@/lib/student-activity";

const enrollSchema = z.object({ courseId: z.string().trim().min(1) });

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = enrollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Course ID is required." }, { status: 400 });
  }

  const course = await prisma.course.findFirst({
    where: { id: parsed.data.courseId, isPublished: true, status: "PUBLISHED" },
    include: { _count: { select: { enrollments: true } } },
  });

  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  // Paid courses must strictly go through verified server-side checkout
  if (!course.isFree && course.priceCents > 0) {
    return NextResponse.json(
      { error: "This is a paid course. Complete checkout to enrol." },
      { status: 402 }
    );
  }

  if (course.enrollmentLimit && course._count.enrollments >= course.enrollmentLimit) {
    return NextResponse.json(
      { error: "This course has reached its enrolment limit." },
      { status: 409 }
    );
  }

  const existing = await prisma.courseEnrollment.findUnique({
    where: {
      studentId_courseId: { studentId: user.id, courseId: course.id },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You are already enrolled in this course." },
      { status: 409 }
    );
  }

  await prisma.courseEnrollment.create({
    data: { studentId: user.id, courseId: course.id },
  });

  await Promise.all([
    recordStudentActivity({
      studentId: user.id,
      action: "Course Enrolled",
      detail: `Enrolled in ${course.title}.`,
      linkHref: `/student/learning/${course.id}`,
    }),
    createStudentNotification({
      userId: user.id,
      category: "COURSE_UPDATE",
      title: "Course Enrolment Confirmed",
      message: `You are now enrolled in ${course.title}. Begin lessons in My Learning.`,
      linkHref: `/student/learning/${course.id}`,
    }),
  ]);

  if (course.instructorId) {
    await createStudentNotification({
      userId: course.instructorId,
      category: "COURSE_UPDATE",
      title: "New Student Enrolment",
      message: `${user.name ?? user.email} enrolled in ${course.title}.`,
      linkHref: "/instructor/dashboard",
    });
  }

  return NextResponse.json({ message: "Enrolled successfully." }, { status: 201 });
}
