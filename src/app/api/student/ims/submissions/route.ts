import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { imsSubmissionSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: student, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = imsSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const task = await prisma.internshipTask.findUnique({
    where: { id: data.taskId },
    select: { id: true, title: true, internshipId: true, studentId: true },
  });

  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  // Ensure student is genuinely SELECTED in this internship and task belongs to them (or cohort-wide)
  const selected = await prisma.internshipApplication.findFirst({
    where: {
      internshipId: task.internshipId,
      studentId: student.id,
      status: "SELECTED",
    },
    select: { id: true },
  });

  if (!selected || (task.studentId && task.studentId !== student.id)) {
    return NextResponse.json(
      { error: "You are not authorized to submit for this task." },
      { status: 403 }
    );
  }

  if (data.fileId) {
    const ownedFile = await prisma.storedFile.findFirst({
      where: { id: data.fileId, userId: student.id },
      select: { id: true },
    });
    if (!ownedFile) {
      return NextResponse.json(
        { error: "Attached deliverable file was not found." },
        { status: 400 }
      );
    }
  }

  const existingCount = await prisma.internshipSubmission.count({
    where: { taskId: task.id, studentId: student.id },
  });

  const [submission] = await prisma.$transaction([
    prisma.internshipSubmission.create({
      data: {
        taskId: task.id,
        studentId: student.id,
        version: existingCount + 1,
        notes: data.notes,
        deliverableUrl: data.deliverableUrl || null,
        fileId: data.fileId || null,
        status: "PENDING_REVIEW",
      },
      select: { id: true, version: true },
    }),
    prisma.internshipTask.update({
      where: { id: task.id },
      data: { status: "SUBMITTED" },
    }),
  ]);

  await recordStudentActivity({
    studentId: student.id,
    action: "Internship Deliverable Submitted",
    detail: `Submitted v${submission.version} for task "${task.title}".`,
    linkHref: "/student/my-internship",
  });

  return NextResponse.json(
    { submission, message: "Deliverable submitted for mentor review." },
    { status: 201 }
  );
}
