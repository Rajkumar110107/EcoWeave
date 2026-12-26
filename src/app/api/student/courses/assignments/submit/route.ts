import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { assignmentSubmissionSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = assignmentSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid assignment response." },
      { status: 400 }
    );
  }

  const assignment = await prisma.courseAssignment.findUnique({
    where: { id: parsed.data.assignmentId },
    select: { id: true, title: true, courseId: true },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Assignment not found." }, { status: 404 });
  }

  const enrolled = await prisma.courseEnrollment.findUnique({
    where: {
      studentId_courseId: { studentId: user.id, courseId: assignment.courseId },
    },
  });

  if (!enrolled) {
    return NextResponse.json(
      { error: "Enroll in the course before submitting assignments." },
      { status: 403 }
    );
  }

  await prisma.assignmentSubmission.upsert({
    where: {
      assignmentId_studentId: { assignmentId: assignment.id, studentId: user.id },
    },
    update: {
      responseText: parsed.data.responseText,
      fileId: parsed.data.fileId || null,
      status: "SUBMITTED",
      submittedAt: new Date(),
    },
    create: {
      assignmentId: assignment.id,
      studentId: user.id,
      responseText: parsed.data.responseText,
      fileId: parsed.data.fileId || null,
      status: "SUBMITTED",
    },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Assignment Submitted",
    detail: `Submitted response for ${assignment.title}.`,
    linkHref: "/student/learning",
  });

  return NextResponse.json({ message: "Assignment submitted." }, { status: 201 });
}
