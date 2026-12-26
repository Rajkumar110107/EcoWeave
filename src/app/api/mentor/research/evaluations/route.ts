import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { researchEvaluationSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchEvaluationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid evaluation." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const project = await prisma.researchProject.findFirst({
    where: { id: d.researchId, mentorId: mentor.id },
    select: { id: true, title: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Not authorized for this research project." }, { status: 403 });
  }

  const participation = await prisma.researchJoinRequest.findUnique({
    where: { studentId_researchId: { studentId: d.studentId, researchId: project.id } },
    select: { status: true },
  });
  if (!participation || participation.status !== "APPROVED") {
    return NextResponse.json({ error: "Student is not approved on this project." }, { status: 400 });
  }

  await prisma.researchEvaluation.upsert({
    where: {
      researchId_studentId: { researchId: project.id, studentId: d.studentId },
    },
    update: {
      summary: d.summary,
      score: d.score ?? null,
      recommendedForCompletion: d.recommendedForCompletion,
    },
    create: {
      researchId: project.id,
      studentId: d.studentId,
      mentorId: mentor.id,
      summary: d.summary,
      score: d.score ?? null,
      recommendedForCompletion: d.recommendedForCompletion,
    },
  });

  await createStudentNotification({
    userId: d.studentId,
    category: "ASSESSMENT_RESULT",
    title: `Research Evaluation Posted`,
    message: `Your mentor submitted a final evaluation for "${project.title}".`,
    linkHref: "/student/research",
  });

  return NextResponse.json({ message: "Research evaluation saved." });
}
