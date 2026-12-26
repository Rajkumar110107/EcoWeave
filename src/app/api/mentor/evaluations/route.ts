import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { internshipEvaluationSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = internshipEvaluationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid evaluation." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const assignment = await prisma.mentorAssignment.findFirst({
    where: { id: data.assignmentId, mentorId: mentor.id },
    include: { internship: { select: { id: true, title: true } } },
  });

  if (!assignment) {
    return NextResponse.json(
      { error: "Assignment not found or forbidden." },
      { status: 403 }
    );
  }

  await prisma.$transaction(async (tx) => {
    const evaluation = await tx.internshipEvaluation.upsert({
      where: { assignmentId: assignment.id },
      update: {
        technicalScore: data.technicalScore,
        communicationScore: data.communicationScore,
        reliabilityScore: data.reliabilityScore,
        teamworkScore: data.teamworkScore ?? null,
        problemSolvingScore: data.problemSolvingScore ?? null,
        initiativeScore: data.initiativeScore ?? null,
        strengths: data.strengths || null,
        improvementAreas: data.improvementAreas || null,
        overallSummary: data.overallSummary,
        recommendedForCompletion: data.recommendedForCompletion,
        submittedAt: new Date(),
      },
      create: {
        assignmentId: assignment.id,
        internshipId: assignment.internshipId,
        studentId: assignment.studentId,
        mentorId: mentor.id,
        technicalScore: data.technicalScore,
        communicationScore: data.communicationScore,
        reliabilityScore: data.reliabilityScore,
        teamworkScore: data.teamworkScore ?? null,
        problemSolvingScore: data.problemSolvingScore ?? null,
        initiativeScore: data.initiativeScore ?? null,
        strengths: data.strengths || null,
        improvementAreas: data.improvementAreas || null,
        overallSummary: data.overallSummary,
        recommendedForCompletion: data.recommendedForCompletion,
      },
      select: { id: true },
    });

    await tx.internshipCompletion.upsert({
      where: { assignmentId: assignment.id },
      update: {
        evaluationId: evaluation.id,
        status: "PENDING_ADMIN_APPROVAL",
      },
      create: {
        applicationId: assignment.applicationId,
        assignmentId: assignment.id,
        internshipId: assignment.internshipId,
        studentId: assignment.studentId,
        evaluationId: evaluation.id,
        status: "PENDING_ADMIN_APPROVAL",
      },
    });
  });

  await createStudentNotification({
    userId: assignment.studentId,
    category: "MENTOR_FEEDBACK",
    title: "Final Internship Evaluation Submitted",
    message: `Your mentor submitted the final evaluation for ${assignment.internship.title}. It is now awaiting administrator review.`,
    linkHref: "/student/my-internship",
  });

  return NextResponse.json({
    message: "Evaluation submitted for administrator approval.",
  });
}
