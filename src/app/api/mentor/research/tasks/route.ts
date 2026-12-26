import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { researchTaskSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid task." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const project = await prisma.researchProject.findFirst({
    where: { id: d.researchId, mentorId: mentor.id },
    select: { id: true, title: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Research project not assigned to you." }, { status: 403 });
  }

  if (d.studentId) {
    const enrolled = await prisma.researchJoinRequest.findUnique({
      where: {
        studentId_researchId: { studentId: d.studentId, researchId: project.id },
      },
      select: { status: true },
    });
    if (!enrolled || enrolled.status !== "APPROVED") {
      return NextResponse.json({ error: "Student is not approved on this project." }, { status: 400 });
    }
  }

  const dueDate = d.dueDate ? new Date(d.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const task = await prisma.researchTask.create({
    data: {
      researchId: project.id,
      mentorId: mentor.id,
      studentId: d.studentId || null,
      title: d.title,
      description: d.description,
      dueDate,
      status: "TODO",
    },
    select: { id: true, title: true },
  });

  if (d.studentId) {
    await createStudentNotification({
      userId: d.studentId,
      category: "PROJECT_ASSIGNMENT",
      title: "New Research Task Assigned",
      message: `Task "${d.title}" was assigned on ${project.title}.`,
      linkHref: "/student/research",
    });
  }

  return NextResponse.json({ task, message: "Research task created." }, { status: 201 });
}
