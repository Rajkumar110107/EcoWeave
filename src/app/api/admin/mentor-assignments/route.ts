import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { mentorAssignmentSchema } from "@/lib/validation/ims";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = mentorAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid assignment." },
      { status: 400 }
    );
  }

  const [application, mentor] = await Promise.all([
    prisma.internshipApplication.findUnique({
      where: { id: parsed.data.applicationId },
      include: { internship: { select: { id: true, title: true } } },
    }),
    prisma.user.findFirst({
      where: {
        id: parsed.data.mentorId,
        isActive: true,
        role: { key: "MENTOR" },
      },
      select: { id: true, name: true, email: true },
    }),
  ]);

  if (!application || application.status !== "SELECTED") {
    return NextResponse.json(
      { error: "Mentors can only be assigned to Selected applications." },
      { status: 400 }
    );
  }

  if (!mentor) {
    return NextResponse.json(
      { error: "Selected user is not an active Mentor account." },
      { status: 400 }
    );
  }

  const assignment = await prisma.$transaction(async (tx) => {
    // Ensure mentor is linked to the parent internship as well
    await tx.internshipMentor.upsert({
      where: {
        internshipId_mentorId: {
          internshipId: application.internshipId,
          mentorId: mentor.id,
        },
      },
      update: {},
      create: {
        internshipId: application.internshipId,
        mentorId: mentor.id,
      },
    });

    const record = await tx.mentorAssignment.upsert({
      where: { applicationId: application.id },
      update: {
        mentorId: mentor.id,
        assignedById: admin.id,
      },
      create: {
        applicationId: application.id,
        internshipId: application.internshipId,
        studentId: application.studentId,
        mentorId: mentor.id,
        assignedById: admin.id,
      },
      select: { id: true, mentorId: true, studentId: true, internshipId: true },
    });

    await tx.internshipCompletion.upsert({
      where: { applicationId: application.id },
      update: {},
      create: {
        applicationId: application.id,
        assignmentId: record.id,
        internshipId: application.internshipId,
        studentId: application.studentId,
        status: "IN_PROGRESS",
      },
    });

    return record;
  });

  await Promise.all([
    createStudentNotification({
      userId: application.studentId,
      category: "PROJECT_ASSIGNMENT",
      title: "Mentor Assigned",
      message: `${mentor.name ?? mentor.email} has been assigned as your mentor for ${application.internship.title}.`,
      linkHref: "/student/my-internship",
    }),
    createStudentNotification({
      userId: mentor.id,
      category: "PROJECT_ASSIGNMENT",
      title: "New Student Assigned",
      message: `A student has been assigned to you under ${application.internship.title}.`,
      linkHref: "/mentor/internships",
    }),
  ]);

  return NextResponse.json({
    assignment,
    message: "Mentor assigned successfully.",
  });
}
