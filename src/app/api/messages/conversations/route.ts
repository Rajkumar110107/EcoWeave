import { NextResponse } from "next/server";
import { canInitiateConversation } from "@/lib/comms-auth";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import { conversationCreateSchema } from "@/lib/validation/comms";

export async function GET() {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId: user.id } } },
    include: {
      participants: {
        include: { user: { select: { id: true, name: true, email: true, role: { select: { key: true } } } } },
      },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { lastMessageAt: "desc" },
  });

  return NextResponse.json({
    conversations: conversations.map((c) => {
      const me = c.participants.find((p) => p.userId === user.id);
      const lastMsg = c.messages[0] ?? null;
      const unread =
        Boolean(lastMsg) &&
        lastMsg.senderId !== user.id &&
        (!me?.lastReadAt || lastMsg.createdAt > me.lastReadAt);

      return {
        id: c.id,
        subject: c.subject,
        isSupport: c.isSupport,
        lastMessageAt: c.lastMessageAt.toISOString(),
        unread,
        participants: c.participants.map((p) => ({
          id: p.user.id,
          name: p.user.name ?? p.user.email,
          email: p.user.email,
          role: p.user.role.key,
        })),
        lastMessage: lastMsg
          ? { body: lastMsg.body, createdAt: lastMsg.createdAt.toISOString(), senderId: lastMsg.senderId }
          : null,
      };
    }),
  });
}

export async function POST(request: Request) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const limit = checkRateLimit(`conv-create:${user.id}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = conversationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid conversation." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const permission = await canInitiateConversation(user.id, user.role, d.recipientId);
  if (!permission.allowed) {
    return NextResponse.json({ error: permission.reason ?? "Forbidden." }, { status: 403 });
  }

  if (d.fileId) {
    const file = await prisma.storedFile.findFirst({
      where: { id: d.fileId, userId: user.id },
      select: { id: true },
    });
    if (!file) {
      return NextResponse.json({ error: "Attachment not found." }, { status: 400 });
    }
  }

  const recipient = await prisma.user.findUnique({
    where: { id: d.recipientId },
    select: { id: true, email: true, name: true },
  });

  const conversation = await prisma.conversation.create({
    data: {
      subject: d.subject || null,
      isSupport: d.isSupport || user.role === "ADMIN" || permission.recipientRole === "ADMIN",
      createdById: user.id,
      lastMessageAt: new Date(),
      participants: {
        create: [
          { userId: user.id, lastReadAt: new Date() },
          { userId: d.recipientId },
        ],
      },
      messages: {
        create: {
          senderId: user.id,
          body: d.body,
          fileId: d.fileId || null,
        },
      },
    },
    select: { id: true },
  });

  if (recipient) {
    await dispatchNotification({
      userId: recipient.id,
      recipientEmail: recipient.email,
      category: "NEW_MESSAGE",
      title: `New message from ${user.name ?? user.email}`,
      message: d.subject ? `${d.subject}: ${d.body.slice(0, 140)}` : d.body.slice(0, 160),
      linkHref: "/messages",
      emailTemplate: "NEW_MESSAGE",
      emailSubject: `New message on EcoWeave from ${user.name ?? user.email}`,
    });
  }

  return NextResponse.json({ conversationId: conversation.id, message: "Conversation started." }, { status: 201 });
}
