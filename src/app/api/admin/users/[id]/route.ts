import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createStudentNotification } from "@/lib/student-activity";
import { adminUserPatchSchema } from "@/lib/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const target = await prisma.user.findUnique({
    where: { id },
    include: { role: { select: { id: true, key: true } } },
  });

  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = adminUserPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid user update." },
      { status: 400 }
    );
  }

  const d = parsed.data;

  // Prevent accidental administrator self-lockout or self-demotion
  if (target.id === admin.id) {
    if (d.isActive === false || d.isSuspended === true) {
      return NextResponse.json(
        { error: "Administrators cannot deactivate or suspend their own account." },
        { status: 400 }
      );
    }
    if (d.roleKey && d.roleKey !== "ADMIN") {
      return NextResponse.json(
        { error: "Administrators cannot remove their own Admin role." },
        { status: 400 }
      );
    }
  }

  let nextRoleId = target.roleId;
  if (d.roleKey && d.roleKey !== target.role.key) {
    const roleRecord = await prisma.role.findUnique({
      where: { key: d.roleKey },
      select: { id: true },
    });
    if (!roleRecord) {
      return NextResponse.json({ error: "Selected role not found." }, { status: 400 });
    }
    nextRoleId = roleRecord.id;
  }

  await prisma.user.update({
    where: { id },
    data: {
      ...(d.name !== undefined ? { name: d.name } : {}),
      ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      ...(d.isSuspended !== undefined
        ? {
            isSuspended: d.isSuspended,
            suspensionReason: d.isSuspended ? d.suspensionReason || null : null,
          }
        : {}),
      ...(d.isVerifiedAccount !== undefined
        ? { isVerifiedAccount: d.isVerifiedAccount }
        : {}),
      ...(d.approvalStatus !== undefined ? { approvalStatus: d.approvalStatus } : {}),
      ...(d.assignedRegion !== undefined
        ? { assignedRegion: d.assignedRegion || null }
        : {}),
      ...(d.availabilityStatus !== undefined
        ? { availabilityStatus: d.availabilityStatus || null }
        : {}),
      roleId: nextRoleId,
    },
  });

  // Invalidate DB sessions if account is deactivated or suspended
  if (d.isActive === false || d.isSuspended === true) {
    await prisma.session.deleteMany({ where: { userId: target.id } });
  }

  if (d.isSuspended === true) {
    await logAuthEvent({
      event: "USER_SUSPENDED",
      userId: target.id,
      email: target.email,
      metadata: { byAdmin: admin.id, reason: d.suspensionReason },
    });
  } else if (d.roleKey && d.roleKey !== target.role.key) {
    await logAuthEvent({
      event: "USER_ROLE_CHANGED",
      userId: target.id,
      email: target.email,
      metadata: { byAdmin: admin.id, from: target.role.key, to: d.roleKey },
    });
  } else if (d.approvalStatus === "APPROVED") {
    await logAuthEvent({
      event: "ACCOUNT_APPROVED",
      userId: target.id,
      email: target.email,
      metadata: { byAdmin: admin.id, role: target.role.key },
    });
    await createStudentNotification({
      userId: target.id,
      category: "GENERAL",
      title: "Account Approved",
      message: "Your EcoWeave account has been verified and approved by an administrator.",
    });
  } else if (d.approvalStatus === "REJECTED") {
    await logAuthEvent({
      event: "ACCOUNT_REJECTED",
      userId: target.id,
      email: target.email,
      metadata: { byAdmin: admin.id, role: target.role.key },
    });
  } else {
    await logAuthEvent({
      event: "USER_UPDATED",
      userId: target.id,
      email: target.email,
      metadata: { byAdmin: admin.id },
    });
  }

  return NextResponse.json({ message: "Account updated successfully." });
}
