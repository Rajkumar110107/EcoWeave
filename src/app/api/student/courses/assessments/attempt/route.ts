import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import {
  createStudentNotification,
  recordStudentActivity,
} from "@/lib/student-activity";

const attemptSchema = z.object({
  assessmentId: z.string().trim().min(1),
  answers: z.record(z.string(), z.union([z.number(), z.boolean(), z.string()])),
});

type LegacyQuestion = {
  id: string;
  type?: "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";
  correctIndex?: number;
  correctBoolean?: boolean;
};

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = attemptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid assessment answers." }, { status: 400 });
  }

  const assessment = await prisma.courseAssessment.findUnique({
    where: { id: parsed.data.assessmentId },
    include: {
      course: { select: { id: true, title: true, instructorId: true } },
    },
  });

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  const enrolled = await prisma.courseEnrollment.findUnique({
    where: {
      studentId_courseId: { studentId: user.id, courseId: assessment.courseId },
    },
  });

  if (!enrolled) {
    return NextResponse.json(
      { error: "Enroll in the course to attempt this assessment." },
      { status: 403 }
    );
  }

  if (assessment.dueDate && assessment.dueDate.getTime() < Date.now()) {
    return NextResponse.json(
      { error: "The deadline for this assessment has passed." },
      { status: 400 }
    );
  }

  if (assessment.attemptLimit) {
    const attemptCount = await prisma.assessmentAttempt.count({
      where: { assessmentId: assessment.id, studentId: user.id },
    });
    if (attemptCount >= assessment.attemptLimit) {
      return NextResponse.json(
        { error: `Attempt limit (${assessment.attemptLimit}) reached.` },
        { status: 400 }
      );
    }
  }

  const questions = Array.isArray(assessment.questions)
    ? (assessment.questions as unknown as LegacyQuestion[])
    : [];

  let objectiveTotal = 0;
  let objectiveCorrect = 0;
  let hasShortAnswer = false;

  for (const q of questions) {
    const kind = q.type ?? "MCQ";
    const ans = parsed.data.answers[q.id];
    if (kind === "SHORT_ANSWER") {
      hasShortAnswer = true;
    } else if (kind === "TRUE_FALSE") {
      objectiveTotal += 1;
      if (ans === q.correctBoolean) objectiveCorrect += 1;
    } else {
      objectiveTotal += 1;
      if (ans === q.correctIndex) objectiveCorrect += 1;
    }
  }

  const scorePercent =
    objectiveTotal > 0 ? Math.round((objectiveCorrect / objectiveTotal) * 100) : 0;
  const needsManualGrading = hasShortAnswer || assessment.manualGradingRequired;
  const passed = !needsManualGrading && scorePercent >= assessment.passingScore;

  const attempt = await prisma.assessmentAttempt.create({
    data: {
      assessmentId: assessment.id,
      studentId: user.id,
      answers: parsed.data.answers,
      scorePercent,
      finalScorePercent: needsManualGrading ? null : scorePercent,
      needsManualGrading,
      passed,
    },
    select: {
      id: true,
      scorePercent: true,
      needsManualGrading: true,
      passed: true,
      attemptedAt: true,
    },
  });

  await Promise.all([
    recordStudentActivity({
      studentId: user.id,
      action: "Assessment Submitted",
      detail: needsManualGrading
        ? `${assessment.title} — awaiting instructor grading.`
        : `${assessment.title} — ${scorePercent}% (${passed ? "Passed" : "Needs Review"}).`,
      linkHref: "/student/assessments",
    }),
    createStudentNotification({
      userId: user.id,
      category: "ASSESSMENT_RESULT",
      title: `Assessment Submitted: ${assessment.title}`,
      message: needsManualGrading
        ? "Objective questions auto-graded. Short-answer questions are awaiting instructor grading."
        : `You scored ${scorePercent}% (${passed ? "Passed" : "Below passing threshold"}).`,
      linkHref: "/student/assessments",
    }),
  ]);

  if (needsManualGrading && assessment.course.instructorId) {
    await createStudentNotification({
      userId: assessment.course.instructorId,
      category: "ASSESSMENT_RESULT",
      title: `Pending Grading: ${assessment.title}`,
      message: `${user.name ?? user.email} submitted an assessment requiring manual grading.`,
      linkHref: "/instructor/dashboard",
    });
  }

  return NextResponse.json(
    { attempt, message: needsManualGrading ? "Submitted for grading." : "Assessment graded." },
    { status: 201 }
  );
}
