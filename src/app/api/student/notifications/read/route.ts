import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().optional(),
  markAll: z.boolean().optional(),
});

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (parsed.data.markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ message: "All notifications marked as read." });
  }

  if (parsed.data.id) {
    await prisma.notification.updateMany({
      where: { id: parsed.data.id, userId: user.id },
      data: { isRead: true },
    });
    return NextResponse.json({ message: "Notification marked as read." });
  }

  return NextResponse.json({ error: "Specify notification id or markAll." }, { status: 400 });
}
