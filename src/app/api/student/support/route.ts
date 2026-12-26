import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { supportTicketSchema } from "@/lib/validation/student";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = supportTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid support request." },
      { status: 400 }
    );
  }

  const ticket = await prisma.supportTicket.create({
    data: {
      studentId: user.id,
      subject: parsed.data.subject,
      category: parsed.data.category,
      message: parsed.data.message,
      status: "OPEN",
    },
    select: { id: true, subject: true, status: true, createdAt: true },
  });

  await recordStudentActivity({
    studentId: user.id,
    action: "Support Ticket Opened",
    detail: `Opened ticket: ${ticket.subject}.`,
    linkHref: "/student/support",
  });

  return NextResponse.json(
    { ticket, message: "Support request submitted." },
    { status: 201 }
  );
}
