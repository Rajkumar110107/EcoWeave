import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { ambassadorApplicationSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application." },
      { status: 400 }
    );
  }

  const existing = await prisma.ambassadorApplication.findUnique({
    where: { studentId: user.id },
  });

  if (existing) {
    return NextResponse.json(
      { error: "You have already submitted an ambassador application." },
      { status: 409 }
    );
  }

  await prisma.ambassadorApplication.create({
    data: {
      studentId: user.id,
      ...parsed.data,
      status: "SUBMITTED",
    },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Ambassador Application",
    detail: "Submitted Student Ambassador application.",
    linkHref: "/student/ambassador",
  });

  return NextResponse.json(
    { message: "Ambassador application submitted." },
    { status: 201 }
  );
}
