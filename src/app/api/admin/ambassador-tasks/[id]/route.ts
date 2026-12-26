import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { ambassadorTaskReviewSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const task = await prisma.ambassadorTask.findUnique({
    where: { id },
    select: { id: true, ambassadorId: true, title: true },
  });
  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorTaskReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task review." }, { status: 400 });
  }

  await prisma.ambassadorTask.update({
    where: { id },
    data: {
      status: parsed.data.status,
      adminFeedback: parsed.data.adminFeedback || null,
    },
  });

  if (task.ambassadorId) {
    await createStudentNotification({
      userId: task.ambassadorId,
      category: "GENERAL",
      title: `Task Updated: ${task.title}`,
      message: parsed.data.adminFeedback || `Status is now ${parsed.data.status.replaceAll("_", " ")}.`,
      linkHref: "/ambassador/activities",
    });
  }

  await logAuthEvent({
    event: "AMBASSADOR_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "REVIEW_TASK", taskId: id, status: parsed.data.status },
  });

  return NextResponse.json({ message: "Task review saved." });
}
