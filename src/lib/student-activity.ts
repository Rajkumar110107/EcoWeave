import "server-only";
import type { NotificationCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function recordStudentActivity(input: {
  studentId: string;
  action: string;
  detail: string;
  linkHref?: string;
}) {
  try {
    await prisma.studentActivity.create({
      data: {
        studentId: input.studentId,
        action: input.action,
        detail: input.detail,
        linkHref: input.linkHref ?? null,
      },
    });
  } catch (error) {
    console.warn("[student-activity] Failed to record activity:", error);
  }
}

export async function createStudentNotification(input: {
  userId: string;
  category: NotificationCategory;
  title: string;
  message: string;
  linkHref?: string;
}) {
  try {
    const pref = await prisma.notificationPreference.findUnique({
      where: { userId: input.userId },
      select: { inAppEnabled: true },
    });
    if (pref && !pref.inAppEnabled) return;

    await prisma.notification.create({
      data: {
        userId: input.userId,
        category: input.category,
        title: input.title,
        message: input.message,
        linkHref: input.linkHref ?? null,
      },
    });
  } catch (error) {
    console.warn("[student-notification] Failed to create notification:", error);
  }
}
