import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { researchProposalSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchProposalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid proposal." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const project = await prisma.researchProject.findUnique({
    where: { id: d.researchId },
    select: { id: true, title: true, isOpen: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Research project not found." }, { status: 404 });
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

  await prisma.researchProposal.create({
    data: {
      researchId: project.id,
      studentId: user.id,
      title: d.title,
      summary: d.summary,
      fileId: d.fileId || null,
      status: "SUBMITTED",
    },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Research Proposal Submitted",
    detail: `Submitted proposal "${d.title}" for ${project.title}.`,
    linkHref: "/student/research",
  });

  return NextResponse.json({ message: "Proposal submitted." }, { status: 201 });
}
