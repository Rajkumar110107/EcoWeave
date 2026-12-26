import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { mentorNoteSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = mentorNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid feedback note." },
      { status: 400 }
    );
  }

  const assignment = await prisma.mentorAssignment.findFirst({
    where: { id: parsed.data.assignmentId, mentorId: mentor.id },
    select: { id: true, studentId: true, internship: { select: { title: true } } },
  });

  if (!assignment) {
    return NextResponse.json(
      { error: "Assignment not found or forbidden." },
      { status: 403 }
    );
  }

  await prisma.mentorFeedback.create({
    data: {
      assignmentId: assignment.id,
      mentorId: mentor.id,
      studentId: assignment.studentId,
      content: parsed.data.content,
      performanceNote: parsed.data.performanceNote || null,
      attendanceStatus: parsed.data.attendanceStatus ?? null,
    },
  });

  await createStudentNotification({
    userId: assignment.studentId,
    category: "MENTOR_FEEDBACK",
    title: "New Mentor Note",
    message: `Feedback added for ${assignment.internship.title}.`,
    linkHref: "/student/my-internship",
  });

  return NextResponse.json({ message: "Feedback note recorded." }, { status: 201 });
}
