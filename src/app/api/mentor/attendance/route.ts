import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { attendanceRecordSchema } from "@/lib/validation/mentor";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = attendanceRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid attendance record." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const sessionDate = new Date(d.sessionDate);
  if (Number.isNaN(sessionDate.getTime())) {
    return NextResponse.json({ error: "Invalid session date." }, { status: 400 });
  }

  const assignment = await prisma.mentorAssignment.findFirst({
    where: { id: d.assignmentId, mentorId: mentor.id },
    select: { id: true, internshipId: true, studentId: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Student is not assigned to you." }, { status: 403 });
  }

  await prisma.attendanceRecord.upsert({
    where: {
      assignmentId_sessionDate_sessionTitle: {
        assignmentId: assignment.id,
        sessionDate,
        sessionTitle: d.sessionTitle,
      },
    },
    update: {
      status: d.status,
      participationNote: d.participationNote || null,
    },
    create: {
      assignmentId: assignment.id,
      internshipId: assignment.internshipId,
      studentId: assignment.studentId,
      mentorId: mentor.id,
      sessionDate,
      sessionTitle: d.sessionTitle,
      status: d.status,
      participationNote: d.participationNote || null,
    },
  });

  return NextResponse.json({ message: "Attendance recorded." }, { status: 201 });
}
