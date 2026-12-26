import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { mentorMessageSchema } from "@/lib/validation/mentor";

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = mentorMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Message cannot be empty." },
      { status: 400 }
    );
  }

  const assignment = await prisma.mentorAssignment.findFirst({
    where: { id: parsed.data.assignmentId, mentorId: mentor.id },
    select: { id: true, studentId: true, internship: { select: { title: true } } },
  });

  if (!assignment) {
    return NextResponse.json({ error: "Unauthorized conversation." }, { status: 403 });
  }

  await prisma.mentorMessage.create({
    data: {
      assignmentId: assignment.id,
      senderId: mentor.id,
      recipientId: assignment.studentId,
      body: parsed.data.body,
    },
  });

  await createStudentNotification({
    userId: assignment.studentId,
    category: "MENTOR_FEEDBACK",
    title: `Message from ${mentor.name ?? "Your Mentor"}`,
    message: parsed.data.body.slice(0, 180),
    linkHref: "/student/my-internship",
  });

  return NextResponse.json({ message: "Message sent." }, { status: 201 });
}
