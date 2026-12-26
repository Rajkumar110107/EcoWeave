import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { courseModuleSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = courseModuleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid module." },
      { status: 400 }
    );
  }

  const course = await prisma.course.findUnique({
    where: { id: parsed.data.courseId },
    select: { id: true, instructorId: true },
  });
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return NextResponse.json({ error: "Not authorized for this course." }, { status: 403 });
  }

  const count = await prisma.courseModule.count({ where: { courseId: course.id } });
  const mod = await prisma.courseModule.create({
    data: {
      courseId: course.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      orderIndex: parsed.data.orderIndex || count + 1,
      isDraft: parsed.data.isDraft,
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ module: mod, message: "Module added." }, { status: 201 });
}
