import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { ambassadorFullApplicationSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT", "AMBASSADOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorFullApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application data." },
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
      return NextResponse.json({ error: "Attached document not found." }, { status: 400 });
    }
  }

  const existing = await prisma.ambassadorApplication.findUnique({
    where: { studentId: user.id },
    select: { id: true, status: true, isDraft: true },
  });

  if (existing && !existing.isDraft && ["SUBMITTED", "UNDER_REVIEW", "APPROVED"].includes(existing.status)) {
    return NextResponse.json(
      { error: "You already have an active Student Ambassador application." },
      { status: 409 }
    );
  }

  const nextStatus = d.isDraft ? "DRAFT" : "SUBMITTED";
  const payload = {
    college: d.college,
    department: d.department,
    academicYear: d.academicYear,
    skills: d.skills || null,
    interests: d.interests || null,
    leadershipExperience: d.leadershipExperience || null,
    motivation: d.motivation,
    socialLinks: d.socialLinks || null,
    fileId: d.fileId || null,
    isDraft: d.isDraft,
    status: nextStatus,
  };

  if (existing) {
    await prisma.ambassadorApplication.update({
      where: { id: existing.id },
      data: payload,
    });
  } else {
    await prisma.ambassadorApplication.create({
      data: {
        studentId: user.id,
        ...payload,
      },
    });
  }

  if (!d.isDraft) {
    if (user.role === "STUDENT") {
      await recordStudentActivity({
        studentId: user.id,
        action: "Ambassador Application",
        detail: "Submitted Student Ambassador application.",
        linkHref: "/ambassador/apply",
      });
    }
    await logAuthEvent({
      event: "AMBASSADOR_ACTION",
      userId: user.id,
      email: user.email,
      metadata: { action: "SUBMIT_APPLICATION" },
    });
  }

  return NextResponse.json(
    { message: d.isDraft ? "Draft saved." : "Ambassador application submitted." },
    { status: existing ? 200 : 201 }
  );
}
