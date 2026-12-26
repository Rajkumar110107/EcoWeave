import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { getClientIp, getUserAgent, hashToken } from "@/lib/security";
import { verifyEmailTokenSchema } from "@/lib/validation/auth";

async function consumeVerificationToken(rawToken: string, headers: Headers) {
  const ipAddress = getClientIp(headers);
  const userAgent = getUserAgent(headers);

  const parsed = verifyEmailTokenSchema.safeParse({ token: rawToken });
  if (!parsed.success) {
    await logAuthEvent({
      event: "EMAIL_VERIFY_INVALID",
      ipAddress,
      userAgent,
      metadata: { reason: "malformed_token" },
    });
    return {
      ok: false as const,
      status: 400,
      error: "Verification link is invalid.",
    };
  }

  const tokenHash = hashToken(parsed.data.token);

  const record = await prisma.verificationToken.findUnique({
    where: { token: tokenHash },
  });

  if (!record || record.expires.getTime() < Date.now()) {
    if (record) {
      await prisma.verificationToken.delete({ where: { token: tokenHash } });
    }
    await logAuthEvent({
      event: "EMAIL_VERIFY_INVALID",
      email: record?.identifier ?? null,
      ipAddress,
      userAgent,
      metadata: { reason: record ? "expired" : "not_found" },
    });
    return {
      ok: false as const,
      status: 400,
      error: "This verification link is invalid or has expired.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: record.identifier },
    select: { id: true, email: true },
  });

  if (!user) {
    await prisma.verificationToken.delete({ where: { token: tokenHash } });
    return {
      ok: false as const,
      status: 400,
      error: "Associated account was not found.",
    };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.deleteMany({
      where: { identifier: user.email },
    }),
  ]);

  await logAuthEvent({
    event: "EMAIL_VERIFIED",
    userId: user.id,
    email: user.email,
    ipAddress,
    userAgent,
  });

  return { ok: true as const, status: 200 };
}

export async function POST(request: Request) {
  let body: { token?: unknown } = {};
  try {
    body = (await request.json()) as { token?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  try {
    const result = await consumeVerificationToken(
      typeof body.token === "string" ? body.token : "",
      request.headers
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }
    return NextResponse.json({
      message: "Your email address has been verified successfully.",
    });
  } catch (error) {
    console.error("[verify-email] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to verify email right now." },
      { status: 500 }
    );
  }
}
