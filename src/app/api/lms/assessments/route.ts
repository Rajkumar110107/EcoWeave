import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { assessmentCreateSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["ADMIN", "MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = assessmentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid assessment." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const course = await prisma.course.findUnique({
    where: { id: d.courseId },
    select: { id: true, instructorId: true },
  });
  if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const manualGradingRequired = d.questions.some((q) => q.type === "SHORT_ANSWER");
  const dueDate = d.dueDate ? new Date(d.dueDate) : null;

  const assessment = await prisma.courseAssessment.create({
    data: {
      courseId: course.id,
      title: d.title,
      description: d.description,
      passingScore: d.passingScore,
      attemptLimit: d.attemptLimit ?? null,
      dueDate: dueDate && !Number.isNaN(dueDate.getTime()) ? dueDate : null,
      manualGradingRequired,
      questions: d.questions.map((q, idx) => ({
        id: `q${idx + 1}`,
        type: q.type,
        prompt: q.prompt,
        options: q.options ?? [],
        correctIndex: q.correctIndex,
        correctBoolean: q.correctBoolean,
        points: q.points,
      })),
      questionItems: {
        createMany: {
          data: d.questions.map((q, idx) => ({
            orderIndex: idx + 1,
            type: q.type,
            prompt: q.prompt,
            options: q.options ?? undefined,
            correctIndex: q.correctIndex ?? null,
            correctBoolean: q.correctBoolean ?? null,
            points: q.points,
          })),
        },
      },
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ assessment, message: "Assessment created." }, { status: 201 });
}
