import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { internshipMentorLinkSchema } from "@/lib/validation/ims";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const internship = await prisma.internship.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!internship) {
    return NextResponse.json({ error: "Internship not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = internshipMentorLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid mentor list." }, { status: 400 });
  }

  const uniqueMentorIds = Array.from(new Set(parsed.data.mentorIds));
  if (uniqueMentorIds.length > 0) {
    const validMentors = await prisma.user.findMany({
      where: {
        id: { in: uniqueMentorIds },
        isActive: true,
        role: { key: "MENTOR" },
      },
      select: { id: true },
    });
    if (validMentors.length !== uniqueMentorIds.length) {
      return NextResponse.json(
        { error: "Only active Mentor accounts can be assigned." },
        { status: 400 }
      );
    }
  }

  await prisma.$transaction([
    prisma.internshipMentor.deleteMany({ where: { internshipId: id } }),
    ...(uniqueMentorIds.length > 0
      ? [
          prisma.internshipMentor.createMany({
            data: uniqueMentorIds.map((mentorId) => ({
              internshipId: id,
              mentorId,
            })),
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ message: "Assigned mentors updated." });
}
