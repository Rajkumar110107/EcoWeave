import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { lessonProgressSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = lessonProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid progress payload." }, { status: 400 });
  }

  const lesson = await prisma.courseLesson.findUnique({
    where: { id: parsed.data.lessonId },
    select: { id: true, courseId: true },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  }

  // Only enrolled students can mark progress
  const enrolled = await prisma.courseEnrollment.findUnique({
    where: {
      studentId_courseId: { studentId: user.id, courseId: lesson.courseId },
    },
  });

  if (!enrolled) {
    return NextResponse.json(
      { error: "Enroll in this course to track lesson completion." },
      { status: 403 }
    );
  }

  await prisma.lessonProgress.upsert({
    where: {
      studentId_lessonId: { studentId: user.id, lessonId: lesson.id },
    },
    update: {
      isCompleted: parsed.data.isCompleted,
      completedAt: parsed.data.isCompleted ? new Date() : null,
    },
    create: {
      studentId: user.id,
      lessonId: lesson.id,
      isCompleted: parsed.data.isCompleted,
      completedAt: parsed.data.isCompleted ? new Date() : null,
    },
  });

  const [totalLessons, completedLessons] = await Promise.all([
    prisma.courseLesson.count({ where: { courseId: lesson.courseId } }),
    prisma.lessonProgress.count({
      where: {
        studentId: user.id,
        isCompleted: true,
        lesson: { courseId: lesson.courseId },
      },
    }),
  ]);

  if (totalLessons > 0 && completedLessons >= totalLessons && !enrolled.completedAt) {
    await prisma.courseEnrollment.update({
      where: { id: enrolled.id },
      data: { completedAt: new Date() },
    });
  }

  return NextResponse.json({
    completedLessons,
    totalLessons,
    progressPercent:
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
  });
}
