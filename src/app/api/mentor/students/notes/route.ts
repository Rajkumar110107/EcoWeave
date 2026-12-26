import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { mentorStudentNoteSchema } from "@/lib/validation/mentor";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = mentorStudentNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid note." },
      { status: 400 }
    );
  }

  const assignment = await prisma.mentorAssignment.findFirst({
    where: { id: parsed.data.assignmentId, mentorId: mentor.id },
    select: { id: true, studentId: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found or forbidden." }, { status: 403 });
  }

  const note = await prisma.mentorStudentNote.create({
    data: {
      assignmentId: assignment.id,
      mentorId: mentor.id,
      studentId: assignment.studentId,
      content: parsed.data.content,
    },
    select: { id: true, createdAt: true },
  });

  return NextResponse.json({ note, message: "Private note saved." }, { status: 201 });
}
