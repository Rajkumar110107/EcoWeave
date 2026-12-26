import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import {
  internshipStatusPatchSchema,
  internshipUpsertSchema,
} from "@/lib/validation/ims";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.internship.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ error: "Internship not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Lightweight status-only toggle (publish / unpublish / archive)
  if (
    body &&
    typeof body === "object" &&
    Object.keys(body).length === 1 &&
    "status" in body
  ) {
    const statusParsed = internshipStatusPatchSchema.safeParse(body);
    if (!statusParsed.success) {
      return NextResponse.json({ error: "Invalid internship status." }, { status: 400 });
    }
    const updated = await prisma.internship.update({
      where: { id },
      data: {
        status: statusParsed.data.status,
        isOpen: statusParsed.data.status === "PUBLISHED",
      },
      select: { id: true, status: true, isOpen: true },
    });
    return NextResponse.json({ internship: updated, message: "Status updated." });
  }

  const parsed = internshipUpsertSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const deadlineDate = data.deadline ? new Date(data.deadline) : null;
  if (deadlineDate && Number.isNaN(deadlineDate.getTime())) {
    return NextResponse.json({ error: "Invalid deadline date." }, { status: 400 });
  }

  const stipendCents =
    data.isPaid && typeof data.stipendAmount === "number"
      ? Math.round(data.stipendAmount * 100)
      : null;

  const updated = await prisma.internship.update({
    where: { id },
    data: {
      title: data.title,
      domain: data.domain,
      summary: data.summary,
      description: data.description,
      eligibility: data.eligibility,
      requiredSkills: data.requiredSkills || null,
      durationLabel: data.durationLabel,
      formatLabel: data.mode === "Remote" ? "Remote-First" : data.mode,
      mode: data.mode,
      location: data.location || null,
      openings: data.openings,
      isPaid: data.isPaid,
      stipendAmountCents: stipendCents,
      stipendCurrency: data.stipendCurrency,
      deadline: deadlineDate,
      applicationQuestions: data.applicationQuestions,
      requiredDocuments: data.requiredDocuments || null,
      status: data.status,
      isOpen: data.status === "PUBLISHED",
    },
    select: { id: true, title: true, status: true },
  });

  return NextResponse.json({ internship: updated, message: "Internship updated." });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.internship.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ error: "Internship not found." }, { status: 404 });
  }

  await prisma.internship.delete({ where: { id } });
  return NextResponse.json({ message: "Internship deleted." });
}
