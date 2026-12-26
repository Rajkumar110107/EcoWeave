import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { ideaBankUpsertSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ideaBankUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid idea submission." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.fileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: d.fileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Attached file not found." }, { status: 400 });
    }
  }

  const status = d.isDraft ? "DRAFT" : "SUBMITTED";
  const idea = await prisma.researchIdea.create({
    data: {
      studentId: user.id,
      title: d.title,
      domain: d.domain,
      category: d.category || null,
      problemStatement: d.problemStatement || null,
      proposedSolution: d.proposedSolution || null,
      summary: d.summary,
      methodology: d.methodology || null,
      fileId: d.fileId || null,
      isDraft: d.isDraft,
      status,
    },
    select: { id: true, title: true, status: true },
  });

  if (!d.isDraft) {
    await recordStudentActivity({
      studentId: user.id,
      action: "Idea Bank Submission",
      detail: `Submitted "${idea.title}" for review.`,
      linkHref: "/student/idea-bank",
    });
  }

  return NextResponse.json(
    { idea, message: d.isDraft ? "Draft saved." : "Idea submitted for review." },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ideaBankUpsertSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: parsed.success ? "Idea ID is required." : parsed.error.issues[0]?.message ?? "Invalid idea data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const existing = await prisma.researchIdea.findFirst({
    where: { id: d.id, studentId: user.id },
    select: { id: true, status: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Idea not found." }, { status: 404 });
  }
  if (!["DRAFT", "REVISION_REQUESTED"].includes(existing.status)) {
    return NextResponse.json(
      { error: "Only drafts or ideas awaiting revision can be edited." },
      { status: 409 }
    );
  }

  await prisma.researchIdea.update({
    where: { id: existing.id },
    data: {
      title: d.title,
      domain: d.domain,
      category: d.category || null,
      problemStatement: d.problemStatement || null,
      proposedSolution: d.proposedSolution || null,
      summary: d.summary,
      methodology: d.methodology || null,
      fileId: d.fileId || null,
      isDraft: d.isDraft,
      status: d.isDraft ? "DRAFT" : "SUBMITTED",
    },
  });

  return NextResponse.json({
    message: d.isDraft ? "Draft updated." : "Idea submitted for review.",
  });
}
