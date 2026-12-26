import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { slugifyInternshipTitle } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";
import { internshipUpsertSchema } from "@/lib/validation/ims";

export async function GET() {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const internships = await prisma.internship.findMany({
    include: {
      mentors: {
        include: { mentor: { select: { id: true, name: true, email: true } } },
      },
      _count: {
        select: {
          applications: true,
          assignments: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ internships });
}

export async function POST(request: Request) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = internshipUpsertSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please correct the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slugBase = slugifyInternshipTitle(data.title);
  const slug = `${slugBase}-${crypto.randomBytes(2).toString("hex")}`;
  const deadlineDate = data.deadline ? new Date(data.deadline) : null;

  if (deadlineDate && Number.isNaN(deadlineDate.getTime())) {
    return NextResponse.json({ error: "Invalid deadline date." }, { status: 400 });
  }

  // Validate any mentorIds belong strictly to active MENTOR users
  let validMentorIds: string[] = [];
  if (data.mentorIds && data.mentorIds.length > 0) {
    const mentors = await prisma.user.findMany({
      where: {
        id: { in: data.mentorIds },
        isActive: true,
        role: { key: "MENTOR" },
      },
      select: { id: true },
    });
    if (mentors.length !== data.mentorIds.length) {
      return NextResponse.json(
        { error: "One or more selected mentors are invalid." },
        { status: 400 }
      );
    }
    validMentorIds = mentors.map((m) => m.id);
  }

  const stipendCents =
    data.isPaid && typeof data.stipendAmount === "number"
      ? Math.round(data.stipendAmount * 100)
      : null;

  const internship = await prisma.internship.create({
    data: {
      slug,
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
      mentors:
        validMentorIds.length > 0
          ? { createMany: { data: validMentorIds.map((mentorId) => ({ mentorId })) } }
          : undefined,
    },
    select: { id: true, title: true, status: true },
  });

  return NextResponse.json(
    { internship, message: "Internship created successfully." },
    { status: 201 }
  );
}
