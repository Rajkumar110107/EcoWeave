import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/dal";
import { slugifyCourseTitle } from "@/lib/lms-helpers";
import { prisma } from "@/lib/prisma";
import { courseUpsertSchema } from "@/lib/validation/lms";

const statusSchema = z.object({
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (body && typeof body === "object" && Object.keys(body).length === 1 && "status" in body) {
    const sp = statusSchema.safeParse(body);
    if (!sp.success) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    await prisma.course.update({
      where: { id },
      data: {
        status: sp.data.status,
        isPublished: sp.data.status === "PUBLISHED",
      },
    });
    return NextResponse.json({ message: "Course status updated." });
  }

  const parsed = courseUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid course data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const cat = await prisma.courseCategory.upsert({
    where: { name: d.category },
    update: {},
    create: { name: d.category, slug: slugifyCourseTitle(d.category) },
    select: { id: true },
  });

  await prisma.course.update({
    where: { id },
    data: {
      code: d.code.toUpperCase(),
      title: d.title,
      category: d.category,
      categoryId: cat.id,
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
  });

  return NextResponse.json({ message: "Course updated." });
}
