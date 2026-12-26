import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { researchProjectUpsertSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.researchProject.findUnique({
    where: { id },
    select: { id: true, title: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Research project not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchProjectUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.mentorId) {
    const mentor = await prisma.user.findFirst({
      where: { id: d.mentorId, role: { key: "MENTOR" } },
      select: { id: true },
    });
    if (!mentor) {
      return NextResponse.json({ error: "Selected mentor not found." }, { status: 400 });
    }
  }

  await prisma.researchProject.update({
    where: { id },
    data: {
      ...(d.title !== undefined && { title: d.title }),
      ...(d.domain !== undefined && { domain: d.domain }),
      ...(d.summary !== undefined && { summary: d.summary }),
      ...(d.description !== undefined && { description: d.description }),
      ...(d.objectives !== undefined && { objectives: d.objectives || null }),
      ...(d.eligibility !== undefined && { eligibility: d.eligibility || null }),
      ...(d.durationLabel !== undefined && { durationLabel: d.durationLabel || null }),
      ...(d.participantLimit !== undefined && { participantLimit: d.participantLimit ?? null }),
      ...(d.mentorId !== undefined && { mentorId: d.mentorId || null }),
      ...(d.status !== undefined && {
        status: d.status,
        completedAt: d.status === "COMPLETED" ? new Date() : null,
      }),
      ...(d.isPublic !== undefined && { isPublic: d.isPublic }),
      ...(d.isOpen !== undefined && { isOpen: d.isOpen }),
    },
  });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "UPDATE_PROJECT", projectId: id, status: d.status },
  });

  return NextResponse.json({ message: "Research project updated." });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.researchProject.findUnique({
    where: { id },
    select: { id: true, title: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Research project not found." }, { status: 404 });
  }

  await prisma.researchProject.delete({ where: { id } });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "DELETE_PROJECT", projectId: id, title: existing.title },
  });

  return NextResponse.json({ message: "Research project deleted." });
}
