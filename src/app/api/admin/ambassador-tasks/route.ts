import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { ambassadorTaskCreateSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorTaskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid task." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const dueDate = d.dueDate ? new Date(d.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const task = await prisma.ambassadorTask.create({
    data: {
      campaignId: d.campaignId || null,
      ambassadorId: d.ambassadorId || null,
      title: d.title,
      instructions: d.instructions,
      deliverableSpec: d.deliverableSpec || null,
      dueDate,
      status: "TODO",
    },
    select: { id: true, title: true },
  });

  if (d.ambassadorId) {
    await createStudentNotification({
      userId: d.ambassadorId,
      category: "GENERAL",
      title: "New Ambassador Task Assigned",
      message: `Task "${d.title}" has been assigned to you.`,
      linkHref: "/ambassador/activities",
    });
  }

  await logAuthEvent({
    event: "AMBASSADOR_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "CREATE_TASK", taskId: task.id },
  });

  return NextResponse.json({ task, message: "Ambassador task created." }, { status: 201 });
}
