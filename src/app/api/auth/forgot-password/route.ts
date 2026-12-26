import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { sendPasswordResetEmail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateOpaqueToken,
  getAppBaseUrl,
  getClientIp,
  getUserAgent,
  hashToken,
} from "@/lib/security";
import { forgotPasswordSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ipAddress = getClientIp(request.headers);
  const userAgent = getUserAgent(request.headers);

  const rateLimit = checkRateLimit(`forgot-password:${ipAddress}`, 6, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many password reset requests. Please try again later." },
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

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const genericMessage =
    "If an account exists with that email address, password reset instructions have been prepared.";

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, name: true, email: true, isActive: true },
    });

    if (user && user.isActive) {
      const rawToken = generateOpaqueToken();
      const tokenHash = hashToken(rawToken);
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expires,
          },
        }),
      ]);

      const resetUrl = `${getAppBaseUrl()}/reset-password?token=${rawToken}`;
      const mailResult = await sendPasswordResetEmail(
        user.email,
        user.name ?? "Member",
        resetUrl
      );

      await logAuthEvent({
        event: "PASSWORD_RESET_REQUESTED",
        userId: user.id,
        email: user.email,
        ipAddress,
        userAgent,
        metadata: { delivered: mailResult.delivered },
      });
    } else {
      await logAuthEvent({
        event: "PASSWORD_RESET_REQUESTED",
        email: parsed.data.email,
        ipAddress,
        userAgent,
        metadata: { accountFound: false },
      });
    }

    // Always return the same generic 200 response to avoid account enumeration
    return NextResponse.json({ message: genericMessage });
  } catch (error) {
    console.error("[forgot-password] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to process password reset right now." },
      { status: 500 }
    );
  }
}
