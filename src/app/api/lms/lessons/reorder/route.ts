import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { lessonReorderSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = lessonReorderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const lesson = await prisma.courseLesson.findUnique({
    where: { id: parsed.data.lessonId },
    include: { course: { select: { id: true, instructorId: true } } },
  });
  if (!lesson) return NextResponse.json({ error: "Lesson not found." }, { status: 404 });
  if (user.role !== "ADMIN" && lesson.course.instructorId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const siblings = await prisma.courseLesson.findMany({
    where: { courseId: lesson.courseId },
    orderBy: { orderIndex: "asc" },
    select: { id: true, orderIndex: true },
  });

  const idx = siblings.findIndex((s) => s.id === lesson.id);
  const swapIdx = parsed.data.direction === "UP" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= siblings.length) {
    return NextResponse.json({ message: "Already at boundary." });
  }

  const other = siblings[swapIdx];
  await prisma.$transaction([
    prisma.courseLesson.update({
      where: { id: lesson.id },
      data: { orderIndex: other.orderIndex },
    }),
    prisma.courseLesson.update({
      where: { id: other.id },
      data: { orderIndex: lesson.orderIndex },
    }),
  ]);

  return NextResponse.json({ message: "Reordered." });
}
