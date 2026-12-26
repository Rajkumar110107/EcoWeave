import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { sendVerificationEmail } from "@/lib/mail";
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

  const rateLimit = checkRateLimit(`resend-verify:${ipAddress}`, 5, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many verification requests. Please wait before trying again." },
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
    "If an unverified account exists for that email address, a new verification link has been prepared.";

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, name: true, email: true, emailVerified: true },
    });

    if (user && !user.emailVerified) {
      const rawToken = generateOpaqueToken();
      const tokenHash = hashToken(rawToken);
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await prisma.$transaction([
        prisma.verificationToken.deleteMany({ where: { identifier: user.email } }),
        prisma.verificationToken.create({
          data: {
            identifier: user.email,
            token: tokenHash,
            expires,
          },
        }),
      ]);

      const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${rawToken}`;
      const mailResult = await sendVerificationEmail(
        user.email,
        user.name ?? "Member",
        verifyUrl
      );

      await logAuthEvent({
        event: "VERIFICATION_RESENT",
        userId: user.id,
        email: user.email,
        ipAddress,
        userAgent,
        metadata: { delivered: mailResult.delivered },
      });
    }

    return NextResponse.json({ message: genericMessage });
  } catch (error) {
    console.error("[resend-verification] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to process your request right now." },
      { status: 500 }
    );
  }
}
