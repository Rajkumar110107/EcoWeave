import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { logAuthEvent } from "@/lib/audit";
import { isRoleKey, type RoleKey } from "@/lib/auth-shared";
import { prisma } from "@/lib/prisma";

export type SafeUserRecord = {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  isActive: boolean;
  role: RoleKey;
  createdAt: Date;
  profile: {
    mobileNumber: string | null;
    college: string | null;
    institution: string | null;
    department: string | null;
    degree: string | null;
    academicYear: string | null;
    website: string | null;
    avatarUrl: string | null;
    bio: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    skills: string | null;
    areasOfInterest: string | null;
    projectsSummary: string | null;
    experienceSummary: string | null;
    emailNotifications: boolean;
    deadlineReminders: boolean;
    qualification: string | null;
    education: string | null;
    areasOfExpertise: string | null;
    researchExperience: string | null;
    motivation: string | null;
    organizationName: string | null;
    contactPerson: string | null;
    phoneNumber: string | null;
    organizationType: string | null;
  } | null;
};

/**
 * Validates the current Auth.js session server-side AND re-fetches the user
 * record from PostgreSQL so deactivated users or server-side role changes take
 * effect immediately without trusting JWT claims alone.
 */
export async function getCurrentUser(): Promise<SafeUserRecord | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      isActive: true,
      isSuspended: true,
      createdAt: true,
      role: { select: { key: true } },
      profile: {
        select: {
          mobileNumber: true,
          college: true,
          institution: true,
          department: true,
          degree: true,
          academicYear: true,
          website: true,
          avatarUrl: true,
          bio: true,
          githubUrl: true,
          linkedinUrl: true,
          skills: true,
          areasOfInterest: true,
          projectsSummary: true,
          experienceSummary: true,
          emailNotifications: true,
          deadlineReminders: true,
          qualification: true,
          education: true,
          areasOfExpertise: true,
          researchExperience: true,
          motivation: true,
          organizationName: true,
          contactPerson: true,
          phoneNumber: true,
          organizationType: true,
        },
      },
    },
  });

  if (!user || !user.isActive || user.isSuspended || !isRoleKey(user.role.key)) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    isActive: user.isActive,
    role: user.role.key,
    createdAt: user.createdAt,
    profile: user.profile,
  };
}

export async function requireUser(): Promise<SafeUserRecord> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireRole(
  allowedRoles: readonly RoleKey[],
  contextPath?: string
): Promise<SafeUserRecord> {
  const user = await requireUser();
  if (!allowedRoles.includes(user.role)) {
    await logAuthEvent({
      event: "UNAUTHORIZED_ACCESS",
      userId: user.id,
      email: user.email,
      metadata: {
        attemptedPath: contextPath ?? "unknown",
        userRole: user.role,
        allowedRoles: [...allowedRoles],
      },
    });
    redirect("/unauthorized");
  }
  return user;
}

export async function authorizeApi(allowedRoles?: readonly RoleKey[]) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    await logAuthEvent({
      event: "UNAUTHORIZED_ACCESS",
      userId: user.id,
      email: user.email,
      metadata: {
        scope: "api",
        userRole: user.role,
        allowedRoles: [...allowedRoles],
      },
    });
    return {
      user: null,
      response: NextResponse.json(
        { error: "You do not have permission to access this resource." },
        { status: 403 }
      ),
    };
  }

  return { user, response: null };
}
