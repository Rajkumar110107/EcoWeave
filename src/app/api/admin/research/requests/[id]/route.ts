import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { researchRequestReviewSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const reqRecord = await prisma.researchJoinRequest.findUnique({
    where: { id },
    include: {
      research: { select: { id: true, title: true, participantLimit: true } },
    },
  });
  if (!reqRecord) {
    return NextResponse.json({ error: "Participation request not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchRequestReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  if (parsed.data.status === "APPROVED" && reqRecord.research.participantLimit) {
    const approvedCount = await prisma.researchJoinRequest.count({
      where: {
        researchId: reqRecord.researchId,
        status: "APPROVED",
        id: { not: reqRecord.id },
      },
    });
    if (approvedCount >= reqRecord.research.participantLimit) {
      return NextResponse.json(
        { error: "Participant limit for this project has been reached." },
        { status: 409 }
      );
    }
  }

  await prisma.researchJoinRequest.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  await createStudentNotification({
    userId: reqRecord.studentId,
    category: "PROJECT_ASSIGNMENT",
    title: `Research Request ${parsed.data.status}`,
    message: `Your participation request for "${reqRecord.research.title}" is now ${parsed.data.status.toLowerCase()}.`,
    linkHref: "/student/research",
  });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "REVIEW_PARTICIPATION", requestId: id, status: parsed.data.status },
  });

  return NextResponse.json({ message: "Participation request updated." });
}
