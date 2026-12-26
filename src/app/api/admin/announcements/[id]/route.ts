import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const existing = await prisma.announcement.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }

  let body: { status?: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED" };
  try {
    body = (await request.json()) as {
      status?: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!body.status || !["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const newlyPublished = body.status === "PUBLISHED" && existing.status !== "PUBLISHED";

  await prisma.announcement.update({
    where: { id },
    data: {
      status: body.status,
      ...(newlyPublished ? { publishedAt: new Date() } : {}),
    },
  });

  if (newlyPublished) {
    const whereClause =
      existing.targetUserIds.length > 0
        ? { id: { in: existing.targetUserIds }, isActive: true }
        : existing.targetRoles.length > 0
          ? { role: { key: { in: existing.targetRoles } }, isActive: true }
          : { isActive: true };

    const recipients = await prisma.user.findMany({
      where: whereClause,
      select: { id: true },
      take: 500,
    });
    await Promise.all(
      recipients.map((r) =>
        dispatchNotification({
          userId: r.id,
          category: "ANNOUNCEMENT",
          title: existing.title,
          message: existing.body,
          linkHref: "/notifications",
        })
      )
    );
  }

  await logAuthEvent({
    event: "ANNOUNCEMENT_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "UPDATE_STATUS", announcementId: id, status: body.status },
  });

  return NextResponse.json({ message: "Announcement updated." });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  await prisma.announcement.delete({ where: { id } });

  await logAuthEvent({
    event: "ANNOUNCEMENT_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "DELETE", announcementId: id },
  });

  return NextResponse.json({ message: "Announcement deleted." });
}
