import "server-only";
import type { AuthAuditEvent, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type AuditLogInput = {
  event: AuthAuditEvent;
  userId?: string | null;
  email?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Prisma.InputJsonValue;
};

/**
 * Persists important authentication & authorization events without ever logging
 * passwords, raw tokens, or session cookies. Never throws so logging issues
 * cannot break authentication UX.
 */
export async function logAuthEvent(input: AuditLogInput): Promise<void> {
  const normalizedEmail = input.email?.trim().toLowerCase() ?? null;

  try {
    await prisma.authAuditLog.create({
      data: {
        event: input.event,
        userId: input.userId ?? null,
        email: normalizedEmail,
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
        metadata: input.metadata ?? undefined,
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[auth-audit] Could not persist audit log (is DATABASE_URL configured?):",
        input.event,
        normalizedEmail ?? "anonymous",
        error instanceof Error ? error.message : String(error)
      );
    }
  }
}
