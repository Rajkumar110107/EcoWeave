import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { slugifyCourseTitle } from "@/lib/lms-helpers";
import { prisma } from "@/lib/prisma";
import { courseUpsertSchema } from "@/lib/validation/lms";

export async function POST(request: Request) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = courseUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid course data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = `${slugifyCourseTitle(d.title)}-${crypto.randomBytes(2).toString("hex")}`;

  const categoryRef = await prisma.courseCategory.upsert({
    where: { name: d.category },
    update: {},
    create: {
      name: d.category,
      slug: `${slugifyCourseTitle(d.category)}-${crypto.randomBytes(2).toString("hex")}`,
    },
    select: { id: true },
  });

  if (d.instructorId) {
    const instructor = await prisma.user.findFirst({
      where: {
        id: d.instructorId,
        isActive: true,
        role: { key: { in: ["MENTOR", "ADMIN"] } },
      },
      select: { id: true },
    });
    if (!instructor) {
      return NextResponse.json({ error: "Invalid instructor account." }, { status: 400 });
    }
  }

  try {
    const course = await prisma.course.create({
      data: {
        code: d.code.toUpperCase(),
        slug,
        title: d.title,
        category: d.category,
        categoryId: categoryRef.id,
        subject: d.subject || null,
        thumbnailUrl: d.thumbnailUrl || null,
        level: d.level,
        format: d.format,
        durationLabel: d.durationLabel || null,
        summary: d.summary,
        description: d.description,
        outcomes: d.outcomes || null,
        prerequisites: d.prerequisites || null,
        tags: d.tags || null,
        isFree: d.isFree,
        priceCents: d.isFree ? 0 : Math.round((d.priceAmount ?? 0) * 100),
        currency: d.currency,
        enrollmentLimit: d.enrollmentLimit ?? null,
        instructorId: d.instructorId || null,
        status: d.status,
        isPublished: d.status === "PUBLISHED",
      },
      select: { id: true, slug: true, title: true },
    });
    return NextResponse.json({ course, message: "Course created." }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Course code already exists or could not be saved." },
      { status: 409 }
    );
  }
}
