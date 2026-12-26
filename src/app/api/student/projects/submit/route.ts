import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { projectSubmissionSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = projectSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 }
    );
  }

  const project = await prisma.studentProject.findFirst({
    where: { id: parsed.data.projectId, studentId: user.id },
    select: { id: true, title: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (parsed.data.fileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: parsed.data.fileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Uploaded deliverable not found." }, { status: 400 });
    }
  }

  const count = await prisma.projectSubmission.count({
    where: { projectId: project.id, studentId: user.id },
  });

  const [submission] = await prisma.$transaction([
    prisma.projectSubmission.create({
      data: {
        projectId: project.id,
        studentId: user.id,
        version: count + 1,
        notes: parsed.data.notes,
        deliverableUrl: parsed.data.deliverableUrl || null,
        fileId: parsed.data.fileId || null,
      },
      select: { id: true, version: true, submittedAt: true },
    }),
    prisma.studentProject.update({
      where: { id: project.id },
      data: { status: "SUBMITTED" },
    }),
  ]);

  await recordStudentActivity({
    studentId: user.id,
    action: "Deliverable Submitted",
    detail: `Submitted v${submission.version} for ${project.title}.`,
    linkHref: "/student/projects",
  });

  return NextResponse.json(
    { submission, message: "Deliverable submitted for mentor review." },
    { status: 201 }
  );
}
