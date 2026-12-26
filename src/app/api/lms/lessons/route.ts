import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { courseLessonSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = courseLessonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid lesson." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const course = await prisma.course.findUnique({
    where: { id: d.courseId },
    select: { id: true, title: true, instructorId: true },
  });
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return NextResponse.json({ error: "Not authorized for this course." }, { status: 403 });
  }

  const count = await prisma.courseLesson.count({ where: { courseId: course.id } });
  const lesson = await prisma.courseLesson.create({
    data: {
      courseId: course.id,
      moduleId: d.moduleId || null,
      title: d.title,
      lessonType: d.lessonType,
      durationMinutes: d.durationMinutes,
      content: d.content,
      videoUrl: d.videoUrl || null,
      resourceUrl: d.resourceUrl || null,
      fileId: d.fileId || null,
      orderIndex: count + 1,
      isDraft: d.isDraft,
    },
    select: { id: true, title: true },
  });

  if (!d.isDraft) {
    const enrolled = await prisma.courseEnrollment.findMany({
      where: { courseId: course.id },
      select: { studentId: true },
    });
    await Promise.all(
      enrolled.map((e) =>
        createStudentNotification({
          userId: e.studentId,
          category: "COURSE_UPDATE",
          title: `New Lesson: ${course.title}`,
          message: `"${lesson.title}" is now available in your learning workspace.`,
          linkHref: `/student/learning/${course.id}`,
        })
      )
    );
  }

  return NextResponse.json({ lesson, message: "Lesson added." }, { status: 201 });
}
