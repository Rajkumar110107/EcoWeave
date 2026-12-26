import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { researchIdeaSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchIdeaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid research idea." },
      { status: 400 }
    );
  }

  const idea = await prisma.researchIdea.create({
    data: {
      studentId: user.id,
      title: parsed.data.title,
      domain: parsed.data.domain,
      summary: parsed.data.summary,
      methodology: parsed.data.methodology || null,
      status: "SUBMITTED",
    },
    select: { id: true, title: true, status: true, createdAt: true },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Research Idea Submitted",
    detail: `Submitted "${idea.title}" to the Idea Bank.`,
    linkHref: "/student/ideas",
  });

  return NextResponse.json(
    { idea, message: "Idea submitted to the EcoWeave Idea Bank." },
    { status: 201 }
  );
}
