/**
 * Secure Administrator Provisioning Script (CLI-only)
 *
 * Public administrator registration is intentionally prohibited.
 * Usage:
 *   ADMIN_NAME="Full Name" \
 *   ADMIN_EMAIL="admin@ecoweavetechnologies.org" \
 *   ADMIN_PASSWORD="<strong-unique-password>" \
 *   npx tsx scripts/provision-admin.ts
 */

import bcrypt from "bcryptjs";
import { AuthAuditEvent, PrismaClient, RoleKey } from "@prisma/client";

const prisma = new PrismaClient();

function validateAdminPassword(password: string): string | null {
  if (password.length < 12) {
    return "ADMIN_PASSWORD must be at least 12 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "ADMIN_PASSWORD must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "ADMIN_PASSWORD must include at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "ADMIN_PASSWORD must include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "ADMIN_PASSWORD must include at least one special character.";
  }
  return null;
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || !name || !password) {
    throw new Error(
      "Missing required environment variables: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set."
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }

  const passwordIssue = validateAdminPassword(password);
  if (passwordIssue) {
    throw new Error(passwordIssue);
  }

  const adminRole = await prisma.role.upsert({
    where: { key: RoleKey.ADMIN },
    update: {},
    create: {
      key: RoleKey.ADMIN,
      name: "Administrator",
      description:
        "Privileged platform administrator provisioned strictly via secure CLI.",
    },
  });

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: { select: { key: true } } },
  });

  if (existing) {
    throw new Error(
      `A user with email ${email} already exists (role: ${existing.role.key}). Refusing to overwrite automatically.`
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        emailVerified: new Date(),
        isActive: true,
        roleId: adminRole.id,
      },
      select: { id: true, email: true, name: true },
    });

    await tx.authAuditLog.create({
      data: {
        userId: created.id,
        email: created.email,
        event: AuthAuditEvent.ADMIN_PROVISIONED,
        metadata: { source: "cli_script" },
      },
    });

    return created;
  });

  console.log(
    `Administrator account provisioned: ${user.email} (id: ${user.id}).`
  );
}

main()
  .catch((error) => {
    console.error("Admin provisioning failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
