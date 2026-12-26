import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { mentorTaskUpdateSchema } from "@/lib/validation/mentor";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.internshipTask.findUnique({
    where: { id },
    select: { id: true, mentorId: true },
  });

  if (!existing || existing.mentorId !== mentor.id) {
    return NextResponse.json({ error: "Task not found or forbidden." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = mentorTaskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid task update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const startDate = d.startDate ? new Date(d.startDate) : undefined;
  const dueDate = d.dueDate ? new Date(d.dueDate) : undefined;

  if (startDate && Number.isNaN(startDate.getTime())) {
    return NextResponse.json({ error: "Invalid start date." }, { status: 400 });
  }
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  await prisma.internshipTask.update({
    where: { id },
    data: {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.description !== undefined ? { description: d.description } : {}),
      ...(d.deliverableSpec !== undefined
        ? { deliverableSpec: d.deliverableSpec || null }
        : {}),
      ...(d.resourceUrl !== undefined ? { resourceUrl: d.resourceUrl || null } : {}),
      ...(d.startDate !== undefined ? { startDate: startDate ?? null } : {}),
      ...(d.dueDate !== undefined ? { dueDate: dueDate ?? null } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
    },
  });

  return NextResponse.json({ message: "Task updated." });
}
