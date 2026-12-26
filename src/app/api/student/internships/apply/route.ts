import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import {
  createStudentNotification,
  recordStudentActivity,
} from "@/lib/student-activity";
import { internshipApplicationSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = internshipApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application data." },
      { status: 400 }
    );
  }

  const internship = await prisma.internship.findUnique({
    where: { id: parsed.data.internshipId },
    select: { id: true, title: true, isOpen: true },
  });

  if (!internship || !internship.isOpen) {
    return NextResponse.json(
      { error: "This internship is not currently accepting applications." },
      { status: 404 }
    );
  }

  const existing = await prisma.internshipApplication.findUnique({
    where: {
      studentId_internshipId: {
        studentId: user.id,
        internshipId: internship.id,
      },
    },
    select: { id: true, status: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You have already applied for this internship." },
      { status: 409 }
    );
  }

  if (parsed.data.resumeFileId) {
    const ownedFile = await prisma.storedFile.findFirst({
      where: { id: parsed.data.resumeFileId, userId: user.id },
      select: { id: true },
    });
    if (!ownedFile) {
      return NextResponse.json(
        { error: "Attached document was not found." },
        { status: 400 }
      );
    }
  }

  const application = await prisma.internshipApplication.create({
    data: {
      studentId: user.id,
      internshipId: internship.id,
      status: "SUBMITTED",
      coverNote: parsed.data.coverNote,
      answers: parsed.data.answers ?? undefined,
      resumeFileId: parsed.data.resumeFileId || null,
    },
    select: { id: true, status: true, submittedAt: true },
  });

  await Promise.all([
    recordStudentActivity({
      studentId: user.id,
      action: "Application Submitted",
      detail: `Applied for ${internship.title}.`,
      linkHref: "/student/applications",
    }),
    createStudentNotification({
      userId: user.id,
      category: "APPLICATION_UPDATE",
      title: "Internship Application Submitted",
      message: `Your application for ${internship.title} has been submitted and is awaiting review.`,
      linkHref: "/student/applications",
    }),
  ]);

  return NextResponse.json(
    { application, message: "Application submitted successfully." },
    { status: 201 }
  );
}
