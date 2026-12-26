import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { researchMilestoneSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR", "ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchMilestoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid milestone." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const project = await prisma.researchProject.findFirst({
    where:
      mentor.role === "ADMIN"
        ? { id: d.researchId }
        : { id: d.researchId, mentorId: mentor.id },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Not authorized for this research project." }, { status: 403 });
  }

  const dueDate = d.dueDate ? new Date(d.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const count = await prisma.researchMilestone.count({
    where: { researchId: project.id },
  });

  const milestone = await prisma.researchMilestone.create({
    data: {
      researchId: project.id,
      title: d.title,
      dueDate,
      status: d.status ?? "PENDING",
      orderIndex: count,
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ milestone, message: "Milestone added." }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR", "ADMIN"]);
  if (response) return response;

  let body: { id?: string; status?: "PENDING" | "IN_PROGRESS" | "COMPLETED" };
  try {
    body = (await request.json()) as {
      id?: string;
      status?: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body.id || !body.status || !["PENDING", "IN_PROGRESS", "COMPLETED"].includes(body.status)) {
    return NextResponse.json({ error: "Milestone ID and valid status required." }, { status: 400 });
  }

  const milestone = await prisma.researchMilestone.findUnique({
    where: { id: body.id },
    include: { research: { select: { mentorId: true } } },
  });
  if (!milestone) {
    return NextResponse.json({ error: "Milestone not found." }, { status: 404 });
  }
  if (mentor.role !== "ADMIN" && milestone.research.mentorId !== mentor.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await prisma.researchMilestone.update({
    where: { id: milestone.id },
    data: { status: body.status },
  });

  return NextResponse.json({ message: "Milestone updated." });
}
