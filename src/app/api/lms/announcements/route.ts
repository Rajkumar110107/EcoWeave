import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { courseAnnouncementSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = courseAnnouncementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid announcement." }, { status: 400 });
  }

  const course = await prisma.course.findUnique({
    where: { id: parsed.data.courseId },
    select: { id: true, title: true, instructorId: true },
  });
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await prisma.courseAnnouncement.create({
    data: {
      courseId: course.id,
      instructorId: user.id,
      title: parsed.data.title,
      body: parsed.data.body,
    },
  });

  const enrollments = await prisma.courseEnrollment.findMany({
    where: { courseId: course.id },
    select: { studentId: true },
  });

  await Promise.all(
    enrollments.map((e) =>
      createStudentNotification({
        userId: e.studentId,
        category: "COURSE_UPDATE",
        title: `${course.title}: ${parsed.data.title}`,
        message: parsed.data.body.slice(0, 220),
        linkHref: `/student/learning/${course.id}`,
      })
    )
  );

  return NextResponse.json(
    { message: `Announcement sent to ${enrollments.length} enrolled student(s).` },
    { status: 201 }
  );
}
