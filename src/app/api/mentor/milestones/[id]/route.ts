import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { imsMilestonePatchSchema } from "@/lib/validation/ims";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  const { id } = await context.params;
  const milestone = await prisma.internshipMilestone.findUnique({
    where: { id },
    select: { id: true, mentorId: true },
  });

  if (!milestone || milestone.mentorId !== mentor.id) {
    return NextResponse.json({ error: "Milestone not found or forbidden." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = imsMilestonePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  await prisma.internshipMilestone.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ message: "Milestone status updated." });
}
