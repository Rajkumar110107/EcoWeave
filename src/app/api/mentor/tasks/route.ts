import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { imsTaskSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = imsTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid task payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const mentorLink = await prisma.internshipMentor.findUnique({
    where: {
      internshipId_mentorId: {
        internshipId: data.internshipId,
        mentorId: mentor.id,
      },
    },
  });

  if (!mentorLink) {
    return NextResponse.json(
      { error: "You are not assigned to this internship." },
      { status: 403 }
    );
  }

  if (data.studentId) {
    const assigned = await prisma.mentorAssignment.findFirst({
      where: {
        internshipId: data.internshipId,
        mentorId: mentor.id,
        studentId: data.studentId,
      },
      select: { id: true },
    });
    if (!assigned) {
      return NextResponse.json(
        { error: "This student is not assigned to you under this internship." },
        { status: 403 }
      );
    }
  }

  const startDate = data.startDate ? new Date(data.startDate) : null;
  const dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (startDate && Number.isNaN(startDate.getTime())) {
    return NextResponse.json({ error: "Invalid start date." }, { status: 400 });
  }
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const task = await prisma.internshipTask.create({
    data: {
      internshipId: data.internshipId,
      studentId: data.studentId || null,
      mentorId: mentor.id,
      title: data.title,
      description: data.description,
      deliverableSpec: data.deliverableSpec || null,
      resourceUrl: data.resourceUrl || null,
      resourceFileId: data.resourceFileId || null,
      startDate,
      dueDate,
      status: "TODO",
    },
    select: { id: true, title: true },
  });

  if (data.studentId) {
    await createStudentNotification({
      userId: data.studentId,
      category: "PROJECT_ASSIGNMENT",
      title: "New Internship Task Assigned",
      message: `${mentor.name ?? "Your mentor"} assigned a new task: ${task.title}.`,
      linkHref: "/student/my-internship",
    });
  } else {
    const assignedStudents = await prisma.mentorAssignment.findMany({
      where: { internshipId: data.internshipId, mentorId: mentor.id },
      select: { studentId: true },
    });
    await Promise.all(
      assignedStudents.map((s) =>
        createStudentNotification({
          userId: s.studentId,
          category: "PROJECT_ASSIGNMENT",
          title: "New Internship Task Assigned",
          message: `A new task was added to your internship: ${task.title}.`,
          linkHref: "/student/my-internship",
        })
      )
    );
  }

  return NextResponse.json({ task, message: "Task created." }, { status: 201 });
}
