import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import { messageSendSchema } from "@/lib/validation/comms";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const { id } = await context.params;
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId: id, userId: user.id } },
    select: { id: true },
  });

  if (!participant) {
    return NextResponse.json({ error: "Conversation not found or access denied." }, { status: 403 });
  }

  const [conversation] = await Promise.all([
    prisma.conversation.findUnique({
      where: { id },
      include: {
        participants: {
          include: { user: { select: { id: true, name: true, email: true, role: { select: { key: true } } } } },
        },
        messages: {
          include: { sender: { select: { id: true, name: true, email: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() },
    }),
  ]);

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({
    conversation: {
      id: conversation.id,
      subject: conversation.subject,
      isSupport: conversation.isSupport,
      participants: conversation.participants.map((p) => ({
        id: p.user.id,
        name: p.user.name ?? p.user.email,
        email: p.user.email,
        role: p.user.role.key,
      })),
      messages: conversation.messages.map((m) => ({
        id: m.id,
        senderId: m.senderId,
        senderName: m.sender.name ?? m.sender.email,
        body: m.body,
        fileId: m.fileId,
        createdAt: m.createdAt.toISOString(),
      })),
    },
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const limit = checkRateLimit(`msg-send:${user.id}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const { id } = await context.params;
  const participant = await prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId: id, userId: user.id } },
    select: { id: true },
  });
  if (!participant) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = messageSendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid message." },
      { status: 400 }
    );
  }

  if (parsed.data.fileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: parsed.data.fileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Attachment not found." }, { status: 400 });
    }
  }

  const [msg] = await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId: id,
        senderId: user.id,
        body: parsed.data.body,
        fileId: parsed.data.fileId || null,
      },
      select: { id: true, body: true, createdAt: true },
    }),
    prisma.conversation.update({
      where: { id },
      data: { lastMessageAt: new Date() },
    }),
    prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: { lastReadAt: new Date() },
    }),
  ]);

  const others = await prisma.conversationParticipant.findMany({
    where: { conversationId: id, userId: { not: user.id } },
    include: { user: { select: { id: true, email: true } } },
  });

  await Promise.all(
    others.map((other) =>
      dispatchNotification({
        userId: other.user.id,
        recipientEmail: other.user.email,
        category: "NEW_MESSAGE",
        title: `New message from ${user.name ?? user.email}`,
        message: parsed.data.body.slice(0, 160),
        linkHref: "/messages",
        emailTemplate: "NEW_MESSAGE",
        emailSubject: `New reply from ${user.name ?? user.email}`,
      })
    )
  );

  return NextResponse.json({ message: msg }, { status: 201 });
}
