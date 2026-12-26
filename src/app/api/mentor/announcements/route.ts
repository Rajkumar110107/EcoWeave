import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { mentorAnnouncementSchema } from "@/lib/validation/mentor";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = mentorAnnouncementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid announcement." },
      { status: 400 }
    );
  }

  const link = await prisma.internshipMentor.findUnique({
    where: {
      internshipId_mentorId: {
        internshipId: parsed.data.internshipId,
        mentorId: mentor.id,
      },
    },
    include: { internship: { select: { title: true } } },
  });

  if (!link) {
    return NextResponse.json({ error: "You are not assigned to this internship." }, { status: 403 });
  }

  await prisma.mentorAnnouncement.create({
    data: {
      internshipId: parsed.data.internshipId,
      mentorId: mentor.id,
      title: parsed.data.title,
      body: parsed.data.body,
    },
  });

  const assignedStudents = await prisma.mentorAssignment.findMany({
    where: { internshipId: parsed.data.internshipId, mentorId: mentor.id },
    select: { studentId: true },
  });

  await Promise.all(
    assignedStudents.map((s) =>
      createStudentNotification({
        userId: s.studentId,
        category: "GENERAL",
        title: `Announcement (${link.internship.title}): ${parsed.data.title}`,
        message: parsed.data.body.slice(0, 240),
        linkHref: "/student/notifications",
      })
    )
  );

  return NextResponse.json(
    { message: `Announcement posted to ${assignedStudents.length} assigned student(s).` },
    { status: 201 }
  );
}
