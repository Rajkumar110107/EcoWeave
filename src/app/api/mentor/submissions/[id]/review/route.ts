import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { imsSubmissionReviewSchema } from "@/lib/validation/ims";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  const { id } = await context.params;
  const submission = await prisma.internshipSubmission.findUnique({
    where: { id },
    include: {
      task: { select: { id: true, title: true, internshipId: true } },
    },
  });

  if (!submission) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  const assignment = await prisma.mentorAssignment.findFirst({
    where: {
      internshipId: submission.task.internshipId,
      studentId: submission.studentId,
      mentorId: mentor.id,
    },
    select: { id: true },
  });

  if (!assignment) {
    return NextResponse.json(
      { error: "You are not authorized to review this student's submission." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = imsSubmissionReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review." },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.internshipSubmission.update({
      where: { id: submission.id },
      data: {
        status: parsed.data.status,
        reviewedAt: new Date(),
        reviewedById: mentor.id,
      },
    }),
    prisma.internshipTask.update({
      where: { id: submission.task.id },
      data: { status: parsed.data.status },
    }),
    prisma.mentorFeedback.create({
      data: {
        submissionId: submission.id,
        assignmentId: assignment.id,
        mentorId: mentor.id,
        studentId: submission.studentId,
        content: parsed.data.content,
        performanceNote: parsed.data.performanceNote || null,
        attendanceStatus: parsed.data.attendanceStatus ?? null,
      },
    }),
  ]);

  await createStudentNotification({
    userId: submission.studentId,
    category: "MENTOR_FEEDBACK",
    title:
      parsed.data.status === "APPROVED"
        ? `Submission Approved: ${submission.task.title}`
        : `Revisions Requested: ${submission.task.title}`,
    message: parsed.data.content,
    linkHref: "/student/my-internship",
  });

  return NextResponse.json({ message: "Submission review saved." });
}
