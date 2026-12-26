import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { researchJoinSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchJoinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const project = await prisma.researchProject.findFirst({
    where: { id: parsed.data.researchId, isOpen: true },
    select: { id: true, title: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Research project not found." }, { status: 404 });
  }

  const existing = await prisma.researchJoinRequest.findUnique({
    where: {
      studentId_researchId: { studentId: user.id, researchId: project.id },
    },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You have already requested to join this project." },
      { status: 409 }
    );
  }

  await prisma.researchJoinRequest.create({
    data: {
      studentId: user.id,
      researchId: project.id,
      statement: parsed.data.statement,
      status: "PENDING",
    },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Research Request Sent",
    detail: `Requested to join ${project.title}.`,
    linkHref: "/student/research",
  });

  return NextResponse.json({ message: "Join request submitted." }, { status: 201 });
}
