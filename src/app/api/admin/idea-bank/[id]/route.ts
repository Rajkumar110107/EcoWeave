import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { ideaBankReviewSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const idea = await prisma.researchIdea.findUnique({
    where: { id },
    select: { id: true, studentId: true, title: true },
  });
  if (!idea) {
    return NextResponse.json({ error: "Idea not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ideaBankReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review update." },
      { status: 400 }
    );
  }

  await prisma.researchIdea.update({
    where: { id },
    data: {
      status: parsed.data.status,
      isDraft: false,
      category: parsed.data.category || null,
      reviewNote: parsed.data.reviewNote || null,
    },
  });

  await createStudentNotification({
    userId: idea.studentId,
    category: "MENTOR_FEEDBACK",
    title: `Idea Bank: ${parsed.data.status.replaceAll("_", " ")}`,
    message:
      parsed.data.reviewNote ||
      `Your idea "${idea.title}" was updated to ${parsed.data.status.replaceAll("_", " ")}.`,
    linkHref: "/student/idea-bank",
  });

  await logAuthEvent({
    event: "IDEA_REVIEWED",
    userId: admin.id,
    email: admin.email,
    metadata: { ideaId: id, status: parsed.data.status },
  });

  return NextResponse.json({ message: "Idea review saved." });
}
