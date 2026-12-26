import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { ambassadorReviewSchema } from "@/lib/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const app = await prisma.ambassadorApplication.findUnique({
    where: { id },
    select: { id: true, studentId: true },
  });

  if (!app) {
    return NextResponse.json({ error: "Ambassador application not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = ambassadorReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await prisma.$transaction([
    prisma.ambassadorApplication.update({
      where: { id },
      data: {
        status: d.status,
        assignedRegion: d.assignedRegion || null,
        responsibilities: d.responsibilities || null,
        adminNote: d.adminNote || null,
      },
    }),
    ...(d.assignedRegion
      ? [
          prisma.user.update({
            where: { id: app.studentId },
            data: { assignedRegion: d.assignedRegion },
          }),
        ]
      : []),
  ]);

  await createStudentNotification({
    userId: app.studentId,
    category: "GENERAL",
    title: `Ambassador Application ${d.status.replace("_", " ")}`,
    message: d.adminNote || `Your Student Ambassador application status is now ${d.status.replace("_", " ")}.`,
    linkHref: "/student/ambassador",
  });

  return NextResponse.json({ message: "Ambassador application updated." });
}
