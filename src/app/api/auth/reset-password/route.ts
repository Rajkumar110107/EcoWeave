import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  getUserAgent,
  hashPassword,
  hashToken,
} from "@/lib/security";
import { resetPasswordSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ipAddress = getClientIp(request.headers);
  const userAgent = getUserAgent(request.headers);

  const rateLimit = checkRateLimit(`reset-password:${ipAddress}`, 8, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      { error: "Please check the password requirements.", fieldErrors },
      { status: 400 }
    );
  }

  const tokenHash = hashToken(parsed.data.token);

  try {
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: {
        user: { select: { id: true, email: true, isActive: true } },
      },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expires.getTime() < Date.now() ||
      !resetRecord.user.isActive
    ) {
      await logAuthEvent({
        event: "PASSWORD_RESET_INVALID",
        userId: resetRecord?.userId ?? null,
        email: resetRecord?.user.email ?? null,
        ipAddress,
        userAgent,
        metadata: {
          reason: !resetRecord
            ? "not_found"
            : resetRecord.usedAt
              ? "already_used"
              : "expired_or_inactive",
        },
      });
      return NextResponse.json(
        { error: "This password reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: resetRecord.userId },
      }),
    ]);

    await logAuthEvent({
      event: "PASSWORD_RESET_COMPLETED",
      userId: resetRecord.userId,
      email: resetRecord.user.email,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (error) {
    console.error("[reset-password] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 }
    );
  }
}
