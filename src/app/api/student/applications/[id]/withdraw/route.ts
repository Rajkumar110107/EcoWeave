import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  const { id } = await context.params;

  const application = await prisma.internshipApplication.findFirst({
    where: { id, studentId: user.id },
    include: { internship: { select: { title: true } } },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (
    application.status === "WITHDRAWN" ||
    application.status === "SELECTED" ||
    application.status === "REJECTED"
  ) {
    return NextResponse.json(
      { error: "This application can no longer be withdrawn." },
      { status: 400 }
    );
  }

  await prisma.internshipApplication.update({
    where: { id: application.id },
    data: { status: "WITHDRAWN" },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Application Withdrawn",
    detail: `Withdrew application for ${application.internship.title}.`,
    linkHref: "/student/applications",
  });

  return NextResponse.json({ message: "Application withdrawn." });
}
