import "server-only";
import type { NotificationCategory } from "@prisma/client";
import { sendTrackedEmail, type EmailTemplateKey } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { getAppBaseUrl } from "@/lib/security";

/**
 * Unified event-driven dispatcher:
 * 1) Persists an in-app notification if user has not disabled in-app alerts.
 * 2) Optionally triggers a tracked transactional email via Resend (recorded in EmailLog).
 * Must only be invoked AFTER the primary database action succeeds.
 */
export async function dispatchNotification(input: {
  userId: string;
  recipientEmail?: string;
  category: NotificationCategory;
  title: string;
  message: string;
  linkHref?: string;
  emailTemplate?: EmailTemplateKey;
  emailSubject?: string;
  emailIdempotencyKey?: string;
}) {
  try {
    const pref = await prisma.notificationPreference.findUnique({
      where: { userId: input.userId },
      select: { inAppEnabled: true },
    });

    if (!pref || pref.inAppEnabled) {
      await prisma.notification.create({
        data: {
          userId: input.userId,
          category: input.category,
          title: input.title,
          message: input.message,
          linkHref: input.linkHref ?? null,
        },
      });
    }
  } catch (err) {
    console.warn("[notify] In-app notification failed:", err instanceof Error ? err.message : err);
  }

  if (input.emailTemplate && input.recipientEmail) {
    const ctaUrl = input.linkHref
      ? `${getAppBaseUrl()}${input.linkHref.startsWith("/") ? input.linkHref : `/${input.linkHref}`}`
      : undefined;
    await sendTrackedEmail({
      userId: input.userId,
      to: input.recipientEmail,
      emailType: input.emailTemplate,
      subject: input.emailSubject ?? input.title,
      heading: input.title,
      body: input.message,
      ctaLabel: "Open in EcoWeave",
      ctaUrl,
      idempotencyKey: input.emailIdempotencyKey,
    });
  }
}
