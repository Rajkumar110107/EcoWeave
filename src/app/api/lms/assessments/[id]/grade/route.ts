import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { gradeAttemptSchema } from "@/lib/validation/lms";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  const { id } = await context.params;
  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id },
    include: {
      assessment: {
        include: { course: { select: { id: true, instructorId: true, title: true } } },
      },
    },
  });
  if (!attempt) return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  if (user.role !== "ADMIN" && attempt.assessment.course.instructorId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = gradeAttemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid grade." }, { status: 400 });
  }

  const finalScorePercent = parsed.data.manualScore;
  const passed = finalScorePercent >= attempt.assessment.passingScore;

  await prisma.assessmentAttempt.update({
    where: { id },
    data: {
      manualScore: finalScorePercent,
      finalScorePercent,
      needsManualGrading: false,
      passed,
      instructorFeedback: parsed.data.instructorFeedback || null,
      gradedById: user.id,
      gradedAt: new Date(),
    },
  });

  await createStudentNotification({
    userId: attempt.studentId,
    category: "ASSESSMENT_RESULT",
    title: `Assessment Graded: ${attempt.assessment.title}`,
    message: `Final score: ${finalScorePercent}% (${passed ? "Passed" : "Needs Review"}).`,
    linkHref: "/student/assessments",
  });

  return NextResponse.json({ message: "Grade recorded." });
}
