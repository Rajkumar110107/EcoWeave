import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification, recordStudentActivity } from "@/lib/student-activity";
import { researchSubmissionSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const approvedParticipation = await prisma.researchJoinRequest.findUnique({
    where: {
      studentId_researchId: { studentId: user.id, researchId: d.researchId },
    },
    include: { research: { select: { id: true, title: true, mentorId: true } } },
  });
  if (!approvedParticipation || approvedParticipation.status !== "APPROVED") {
    return NextResponse.json(
      { error: "Only approved participants can submit progress reports for this project." },
      { status: 403 }
    );
  }

  if (d.fileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: d.fileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Attached file not found." }, { status: 400 });
    }
  }

  const count = await prisma.researchSubmission.count({
    where: { researchId: d.researchId, studentId: user.id },
  });

  await prisma.researchSubmission.create({
    data: {
      researchId: d.researchId,
      studentId: user.id,
      title: d.title,
      summary: d.summary,
      fileId: d.fileId || null,
      version: count + 1,
      status: "PENDING_REVIEW",
    },
  });

  if (approvedParticipation.research.mentorId) {
    await createStudentNotification({
      userId: approvedParticipation.research.mentorId,
      category: "PROJECT_ASSIGNMENT",
      title: "New Research Progress Report",
      message: `${user.name ?? user.email} submitted "${d.title}" for ${approvedParticipation.research.title}.`,
      linkHref: "/mentor/research",
    });
  }

  await recordStudentActivity({
    studentId: user.id,
    action: "Research Progress Report",
    detail: `Submitted "${d.title}" (v${count + 1}).`,
    linkHref: "/student/research",
  });

  return NextResponse.json({ message: "Progress report submitted." }, { status: 201 });
}
