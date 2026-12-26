import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { announcementUpsertSchema } from "@/lib/validation/comms";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = announcementUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid announcement." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const scheduledFor = d.scheduledFor ? new Date(d.scheduledFor) : null;
  if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
    return NextResponse.json({ error: "Invalid scheduled timestamp." }, { status: 400 });
  }

  const isPublishing = d.status === "PUBLISHED";

  const announcement = await prisma.announcement.create({
    data: {
      title: d.title,
      body: d.body,
      targetRoles: d.targetRoles,
      targetUserIds: d.targetUserIds,
      status: d.status,
      scheduledFor,
      publishedAt: isPublishing ? new Date() : null,
      createdById: admin.id,
    },
  });

  let recipientsNotified = 0;
  if (isPublishing) {
    const whereClause =
      d.targetUserIds.length > 0
        ? { id: { in: d.targetUserIds }, isActive: true }
        : d.targetRoles.length > 0
          ? { role: { key: { in: d.targetRoles } }, isActive: true }
          : { isActive: true };

    const recipients = await prisma.user.findMany({
      where: whereClause,
      select: { id: true, email: true },
      take: 500,
    });

    await Promise.all(
      recipients.map((r) =>
        dispatchNotification({
          userId: r.id,
          recipientEmail: d.sendEmails ? r.email : undefined,
          category: "ANNOUNCEMENT",
          title: d.title,
          message: d.body,
          linkHref: "/notifications",
          emailTemplate: d.sendEmails ? "ANNOUNCEMENT" : undefined,
          emailSubject: `EcoWeave Announcement: ${d.title}`,
          emailIdempotencyKey: d.sendEmails ? `ann-${announcement.id}-${r.id}` : undefined,
        })
      )
    );
    recipientsNotified = recipients.length;
  }

  await logAuthEvent({
    event: "ANNOUNCEMENT_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "CREATE", announcementId: announcement.id, status: d.status, recipientsNotified },
  });

  return NextResponse.json(
    {
      announcement,
      message: isPublishing
        ? `Announcement published and queued for ${recipientsNotified} recipient(s).`
        : "Announcement saved.",
    },
    { status: 201 }
  );
}
