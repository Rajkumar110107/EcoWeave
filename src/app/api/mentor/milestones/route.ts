import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { imsMilestoneSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = imsMilestoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid milestone." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const mentorLink = await prisma.internshipMentor.findUnique({
    where: {
      internshipId_mentorId: {
        internshipId: data.internshipId,
        mentorId: mentor.id,
      },
    },
  });

  if (!mentorLink) {
    return NextResponse.json(
      { error: "You are not assigned to this internship." },
      { status: 403 }
    );
  }

  if (data.studentId) {
    const assigned = await prisma.mentorAssignment.findFirst({
      where: {
        internshipId: data.internshipId,
        mentorId: mentor.id,
        studentId: data.studentId,
      },
      select: { id: true },
    });
    if (!assigned) {
      return NextResponse.json(
        { error: "This student is not assigned to you." },
        { status: 403 }
      );
    }
  }

  const dueDate = data.dueDate ? new Date(data.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const milestone = await prisma.internshipMilestone.create({
    data: {
      internshipId: data.internshipId,
      studentId: data.studentId || null,
      mentorId: mentor.id,
      title: data.title,
      description: data.description || null,
      dueDate,
      orderIndex: data.orderIndex,
      status: "PENDING",
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ milestone, message: "Milestone created." }, { status: 201 });
}
