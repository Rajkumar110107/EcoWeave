import { NextResponse } from "next/server";
import type { NotificationCategory } from "@prisma/client";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category")?.trim();
  const unreadOnly = searchParams.get("unread") === "true";

  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: {
        userId: user.id,
        ...(category && category !== "ALL" ? { category: category as NotificationCategory } : {}),
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.notification.count({
      where: { userId: user.id, isRead: false },
    }),
  ]);

  return NextResponse.json({ items, unreadCount });
}

export async function PATCH(request: Request) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  let body: { id?: string; markAll?: boolean };
  try {
    body = (await request.json()) as { id?: string; markAll?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (body.markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ message: "All notifications marked as read." });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Notification ID is required." }, { status: 400 });
  }

  await prisma.notification.updateMany({
    where: { id: body.id, userId: user.id },
    data: { isRead: true },
  });

  return NextResponse.json({ message: "Notification marked as read." });
}
