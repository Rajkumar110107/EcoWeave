import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { isPublicRegistrationRole } from "@/lib/auth-shared";
import { sendVerificationEmail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  generateOpaqueToken,
  getAppBaseUrl,
  getClientIp,
  getUserAgent,
  hashPassword,
  hashToken,
} from "@/lib/security";
import { registrationSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const ipAddress = getClientIp(request.headers);
  const userAgent = getUserAgent(request.headers);

  const rateLimit = checkRateLimit(`register:${ipAddress}`, 8, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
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

  // Defense in depth: explicitly detect and log attempts to register privileged roles
  if (
    body &&
    typeof body === "object" &&
    "accountType" in body &&
    !isPublicRegistrationRole((body as { accountType?: unknown }).accountType)
  ) {
    await logAuthEvent({
      event: "REGISTER_BLOCKED_ROLE",
      ipAddress,
      userAgent,
      metadata: {
        attemptedRole: String(
          (body as { accountType?: unknown }).accountType ?? "unknown"
        ).slice(0, 40),
      },
    });
    return NextResponse.json(
      { error: "Selected account type is not permitted for self-registration." },
      { status: 403 }
    );
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error: "Please correct the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Never trust a role property sent by the browser beyond our validated allowlist
  if ("role" in (body as Record<string, unknown>)) {
    const submittedRole = String((body as Record<string, unknown>).role);
    if (submittedRole.toUpperCase() === "ADMIN") {
      await logAuthEvent({
        event: "REGISTER_BLOCKED_ROLE",
        email: data.email,
        ipAddress,
        userAgent,
        metadata: { reason: "injected_role_field" },
      });
      return NextResponse.json(
        { error: "Unauthorized role assignment attempt." },
        { status: 403 }
      );
    }
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (existing) {
      await logAuthEvent({
        event: "REGISTER_DUPLICATE_EMAIL",
        email: data.email,
        ipAddress,
        userAgent,
      });
      return NextResponse.json(
        {
          error: "An account with this email address already exists.",
          fieldErrors: {
            email: "An account with this email address already exists.",
          },
        },
        { status: 409 }
      );
    }

    const roleRecord = await prisma.role.findUnique({
      where: { key: data.accountType },
      select: { id: true, key: true },
    });

    if (!roleRecord) {
      return NextResponse.json(
        {
          error:
            "Account roles are not initialized in the database. Run the role seed script first.",
        },
        { status: 503 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const rawVerifyToken = generateOpaqueToken();
    const verifyTokenHash = hashToken(rawVerifyToken);
    const verifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const displayName =
      data.accountType === "PARTNER" ? data.contactPerson : data.fullName;

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: displayName,
          email: data.email,
          passwordHash,
          isActive: true,
          roleId: roleRecord.id,
          profile: {
            create:
              data.accountType === "STUDENT"
                ? {
                    mobileNumber: data.mobileNumber,
                    college: data.college,
                    department: data.department,
                    degree: data.degree,
                    academicYear: data.academicYear,
                    skills: data.skills,
                    areasOfInterest: data.areasOfInterest,
                  }
                : data.accountType === "MENTOR"
                  ? {
                      mobileNumber: data.mobileNumber,
                      qualification: data.qualification,
                      institution: data.institution,
                      areasOfExpertise: data.areasOfExpertise,
                      researchExperience: data.researchExperience,
                    }
                  : data.accountType === "AMBASSADOR"
                    ? {
                        college: data.college,
                        department: data.department,
                        academicYear: data.academicYear,
                        motivation: data.motivation,
                      }
                    : {
                        organizationName: data.organizationName,
                        contactPerson: data.contactPerson,
                        phoneNumber: data.phoneNumber,
                        organizationType: data.organizationType,
                        website: data.website || null,
                      },
          },
        },
        select: { id: true, email: true, name: true },
      });

      await tx.verificationToken.create({
        data: {
          identifier: user.email,
          token: verifyTokenHash,
          expires: verifyExpires,
        },
      });

      return user;
    });

    const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${rawVerifyToken}`;
    const mailResult = await sendVerificationEmail(
      createdUser.email,
      createdUser.name ?? "Member",
      verifyUrl
    );

    await logAuthEvent({
      event: "REGISTER_SUCCESS",
      userId: createdUser.id,
      email: createdUser.email,
      ipAddress,
      userAgent,
      metadata: {
        role: data.accountType,
        verificationEmailDelivered: mailResult.delivered,
      },
    });

    return NextResponse.json(
      {
        message: mailResult.delivered
          ? "Account created. Please check your email to verify your address."
          : "Account created successfully. Email delivery is not configured yet, so please follow the verification setup instructions in AUTH_SETUP.md.",
        verificationEmailSent: mailResult.delivered,
        accountType: data.accountType,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "[register] Error creating account:",
      error instanceof Error ? error.message : "unknown error"
    );
    return NextResponse.json(
      {
        error:
          "Unable to complete registration right now. Confirm the database is configured and try again.",
      },
      { status: 500 }
    );
  }
}
