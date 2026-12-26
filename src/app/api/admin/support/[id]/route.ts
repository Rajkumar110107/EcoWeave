import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { supportTicketReplySchema } from "@/lib/validation/comms";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: { student: { select: { id: true, email: true } } },
  });
  if (!ticket) {
    return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = supportTicketReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  await prisma.supportTicket.update({
    where: { id },
    data: {
      ...(d.status && { status: d.status }),
      ...(d.assignedToId !== undefined && { assignedToId: d.assignedToId || null }),
      ...(d.response && !d.isInternal ? { response: d.response } : {}),
      ...(d.internalNote !== undefined && { internalNote: d.internalNote || null }),
    },
  });

  if (d.response && d.response.trim().length > 0) {
    await prisma.supportTicketMessage.create({
      data: {
        ticketId: id,
        senderId: admin.id,
        body: d.response,
        isInternal: d.isInternal,
      },
    });
  }

  if (!d.isInternal && (d.response || d.status)) {
    await dispatchNotification({
      userId: ticket.student.id,
      recipientEmail: ticket.student.email,
      category: "GENERAL",
      title: `Support Ticket Updated: ${ticket.subject}`,
      message: d.response || `Your support ticket status is now ${(d.status ?? ticket.status).replaceAll("_", " ")}.`,
      linkHref: "/student/support",
    });
  }

  await logAuthEvent({
    event: "SUPPORT_UPDATED",
    userId: admin.id,
    email: admin.email,
    metadata: { ticketId: id, status: d.status, isInternal: d.isInternal },
  });

  return NextResponse.json({ message: "Support ticket updated." });
}
