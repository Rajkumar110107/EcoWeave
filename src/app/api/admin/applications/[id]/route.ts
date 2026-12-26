import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { applicationReviewSchema } from "@/lib/validation/ims";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const application = await prisma.internshipApplication.findUnique({
    where: { id },
    include: { internship: { select: { id: true, title: true } } },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = applicationReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const nextStatus = data.status ?? application.status;
  const statusChanged = nextStatus !== application.status;

  await prisma.$transaction(async (tx) => {
    await tx.internshipApplication.update({
      where: { id: application.id },
      data: {
        status: nextStatus,
        decisionNote:
          data.decisionNote !== undefined
            ? data.decisionNote || null
            : application.decisionNote,
        internalNotes:
          data.internalNotes !== undefined
            ? data.internalNotes || null
            : application.internalNotes,
        infoRequested:
          data.infoRequested !== undefined
            ? data.infoRequested
            : application.infoRequested,
        infoRequestMessage:
          data.infoRequestMessage !== undefined
            ? data.infoRequestMessage || null
            : application.infoRequestMessage,
      },
    });

    if (statusChanged) {
      await tx.applicationStatusHistory.create({
        data: {
          applicationId: application.id,
          fromStatus: application.status,
          toStatus: nextStatus,
          changedById: admin.id,
          note: data.decisionNote || data.internalNotes || null,
        },
      });
    }
  });

  if (statusChanged) {
    await createStudentNotification({
      userId: application.studentId,
      category:
        nextStatus === "SELECTED"
          ? "INTERNSHIP_SELECTION"
          : "APPLICATION_UPDATE",
      title: `Application ${nextStatus.replace("_", " ")}`,
      message: `Your application for ${application.internship.title} is now ${nextStatus.replace("_", " ")}.${
        data.decisionNote ? ` Note: ${data.decisionNote}` : ""
      }`,
      linkHref:
        nextStatus === "SELECTED"
          ? "/student/my-internship"
          : "/student/applications",
    });
  } else if (data.infoRequested && data.infoRequestMessage) {
    await createStudentNotification({
      userId: application.studentId,
      category: "APPLICATION_UPDATE",
      title: "Additional Information Requested",
      message: `Regarding ${application.internship.title}: ${data.infoRequestMessage}`,
      linkHref: "/student/applications",
    });
  }

  return NextResponse.json({ message: "Application updated." });
}
