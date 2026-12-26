import "server-only";
import { prisma } from "@/lib/prisma";

export type MailDeliveryResult = {
  delivered: boolean;
  emailLogId?: string;
  providerMessageId?: string;
  reason?: "EMAIL_NOT_CONFIGURED" | "PROVIDER_ERROR" | "DUPLICATE_SKIPPED" | "OPTED_OUT";
  errorMessage?: string;
};

export type EmailTemplateKey =
  | "EMAIL_VERIFICATION"
  | "PASSWORD_RESET"
  | "WELCOME"
  | "INTERNSHIP_APPLICATION"
  | "APPLICATION_STATUS"
  | "MENTOR_ASSIGNMENT"
  | "TASK_DEADLINE"
  | "SUBMISSION_FEEDBACK"
  | "COURSE_ENROLMENT"
  | "PAYMENT_RECEIPT"
  | "ASSESSMENT_RESULT"
  | "CERTIFICATE_AVAILABLE"
  | "RESEARCH_UPDATE"
  | "AMBASSADOR_UPDATE"
  | "ANNOUNCEMENT"
  | "NEW_MESSAGE";

type PreferenceKey =
  | "internshipEmails"
  | "courseEmails"
  | "researchEmails"
  | "ambassadorEmails"
  | "messageEmails"
  | "announcementEmails";

const TEMPLATE_PREFERENCE_MAP: Partial<Record<EmailTemplateKey, PreferenceKey>> = {
  INTERNSHIP_APPLICATION: "internshipEmails",
  APPLICATION_STATUS: "internshipEmails",
  MENTOR_ASSIGNMENT: "internshipEmails",
  TASK_DEADLINE: "internshipEmails",
  SUBMISSION_FEEDBACK: "internshipEmails",
  COURSE_ENROLMENT: "courseEmails",
  PAYMENT_RECEIPT: "courseEmails",
  ASSESSMENT_RESULT: "courseEmails",
  CERTIFICATE_AVAILABLE: "courseEmails",
  RESEARCH_UPDATE: "researchEmails",
  AMBASSADOR_UPDATE: "ambassadorEmails",
  ANNOUNCEMENT: "announcementEmails",
  NEW_MESSAGE: "messageEmails",
};

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeActionUrl(url?: string): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return null;
}

export function renderEcoWeaveEmail(params: {
  heading: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): { html: string; text: string } {
  const safeHref = safeActionUrl(params.ctaUrl);
  const textLines = [
    params.heading,
    "",
    params.body,
    ...(safeHref ? ["", `${params.ctaLabel ?? "Open"}: ${safeHref}`] : []),
    "",
    params.footerNote ?? "Sent by EcoWeave Technologies.",
  ];

  const html = `
    <div style="font-family: Arial, sans-serif; color: #1F1912; background: #FDF6ED; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #FEFCFB; border: 1px solid #E6DED2; border-radius: 14px; padding: 28px;">
        <p style="font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #7C5E44; margin: 0 0 12px;">EcoWeave Technologies</p>
        <h1 style="font-family: Georgia, serif; font-size: 24px; margin: 0 0 14px; color: #1F1912;">${escapeHtml(params.heading)}</h1>
        <p style="font-size: 14px; line-height: 1.65; color: #5E442F; white-space: pre-line;">${escapeHtml(params.body)}</p>
        ${
          safeHref
            ? `<p style="margin: 24px 0;"><a href="${escapeHtml(safeHref)}" style="background: #5E442F; color: #FEFCFB; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-size: 14px; font-weight: 600; display: inline-block;">${escapeHtml(params.ctaLabel ?? "View Details")}</a></p>`
            : ""
        }
        <hr style="border: 0; border-top: 1px solid #E6DED2; margin: 24px 0 16px;" />
        <p style="font-size: 12px; color: #7C5E44; line-height: 1.5; margin: 0;">${escapeHtml(params.footerNote ?? "You received this email regarding your EcoWeave Technologies account.")}</p>
      </div>
    </div>
  `;

  return { html, text: textLines.join("\n") };
}

async function deliverViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{
  ok: boolean;
  providerMessageId?: string;
  reason?: "EMAIL_NOT_CONFIGURED" | "PROVIDER_ERROR";
  errorMessage?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    return {
      ok: false,
      reason: "EMAIL_NOT_CONFIGURED",
      errorMessage: "RESEND_API_KEY or EMAIL_FROM is not configured.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return {
        ok: false,
        reason: "PROVIDER_ERROR",
        errorMessage: `HTTP ${response.status}: ${errorText.slice(0, 300)}`,
      };
    }

    const data = (await response.json().catch(() => ({}))) as { id?: string };
    return { ok: true, providerMessageId: data.id };
  } catch (error) {
    return {
      ok: false,
      reason: "PROVIDER_ERROR",
      errorMessage: error instanceof Error ? error.message.slice(0, 300) : "Network error",
    };
  }
}

/**
 * Event-driven tracked email sender.
 * - Never claims delivery unless the provider returns HTTP 2xx.
 * - Deduplicates when `idempotencyKey` is supplied.
 * - Respects user `NotificationPreference` for non-security templates.
 * - Records delivery status in `EmailLog`.
 */
export async function sendTrackedEmail(input: {
  userId?: string | null;
  to: string;
  emailType: EmailTemplateKey;
  subject: string;
  heading: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
  idempotencyKey?: string;
  skipPreferences?: boolean;
}): Promise<MailDeliveryResult> {
  const normalizedTo = input.to.trim().toLowerCase();

  // Check user preferences for non-security notifications
  const prefKey = TEMPLATE_PREFERENCE_MAP[input.emailType];
  if (input.userId && prefKey && !input.skipPreferences) {
    try {
      const pref = await prisma.notificationPreference.findUnique({
        where: { userId: input.userId },
      });
      if (pref && (!pref.emailEnabled || !pref[prefKey])) {
        return { delivered: false, reason: "OPTED_OUT" };
      }
    } catch {
      // Proceed only when preference table unavailable
    }
  }

  let logId: string | undefined;
  if (input.idempotencyKey) {
    try {
      const existing = await prisma.emailLog.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
        select: { id: true, status: true },
      });
      if (existing && existing.status === "SENT") {
        return { delivered: true, emailLogId: existing.id, reason: "DUPLICATE_SKIPPED" };
      }
      if (existing) {
        logId = existing.id;
      }
    } catch {
      // Continue safely
    }
  }

  const { html, text } = renderEcoWeaveEmail({
    heading: input.heading,
    body: input.body,
    ctaLabel: input.ctaLabel,
    ctaUrl: input.ctaUrl,
    footerNote: input.footerNote,
  });

  const result = await deliverViaResend({
    to: normalizedTo,
    subject: input.subject,
    html,
    text,
  });

  const status = result.ok
    ? "SENT"
    : result.reason === "EMAIL_NOT_CONFIGURED"
      ? "NOT_CONFIGURED"
      : "FAILED";

  try {
    if (logId) {
      await prisma.emailLog.update({
        where: { id: logId },
        data: {
          status,
          providerMessageId: result.providerMessageId ?? null,
          errorMessage: result.errorMessage ?? null,
          attempts: { increment: 1 },
          lastAttemptAt: new Date(),
          ...(result.ok ? { sentAt: new Date() } : {}),
        },
      });
    } else {
      const created = await prisma.emailLog.create({
        data: {
          userId: input.userId ?? null,
          recipientEmail: normalizedTo,
          emailType: input.emailType,
          subject: input.subject,
          status,
          providerMessageId: result.providerMessageId ?? null,
          errorMessage: result.errorMessage ?? null,
          idempotencyKey: input.idempotencyKey ?? null,
          attempts: 1,
          lastAttemptAt: new Date(),
          sentAt: result.ok ? new Date() : null,
        },
        select: { id: true },
      });
      logId = created.id;
    }
  } catch (err) {
    console.warn("[email-log] Could not persist EmailLog:", err instanceof Error ? err.message : err);
  }

  return {
    delivered: result.ok,
    emailLogId: logId,
    providerMessageId: result.providerMessageId,
    reason: result.reason,
    errorMessage: result.errorMessage,
  };
}

export async function sendVerificationEmail(
  to: string,
  name: string,
  verifyUrl: string
): Promise<MailDeliveryResult> {
  return sendTrackedEmail({
    to,
    emailType: "EMAIL_VERIFICATION",
    subject: "Verify your EcoWeave Technologies account",
    heading: "Verify your email address",
    body: `Hello ${name}, please confirm your email address to complete your account verification. This link expires in 24 hours.`,
    ctaLabel: "Verify Email",
    ctaUrl: verifyUrl,
    footerNote: "If you did not create an EcoWeave account, you can safely ignore this email.",
    skipPreferences: true,
  });
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetUrl: string
): Promise<MailDeliveryResult> {
  return sendTrackedEmail({
    to,
    emailType: "PASSWORD_RESET",
    subject: "Reset your EcoWeave Technologies password",
    heading: "Reset your password",
    body: `Hello ${name}, use the link below to choose a new password. This link is single-use and expires in 1 hour.`,
    ctaLabel: "Reset Password",
    ctaUrl: resetUrl,
    footerNote: "If you did not request a password reset, you can safely ignore this email.",
    skipPreferences: true,
  });
}
