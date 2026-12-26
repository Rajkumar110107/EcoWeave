export const ROLE_KEYS = [
  "STUDENT",
  "MENTOR",
  "ADMIN",
  "AMBASSADOR",
  "PARTNER",
] as const;

export type RoleKey = (typeof ROLE_KEYS)[number];

/**
 * Only these four roles may ever be chosen during public self-registration.
 * ADMIN accounts are provisioned exclusively via scripts/provision-admin.ts.
 */
export const PUBLIC_REGISTRATION_ROLES = [
  "STUDENT",
  "MENTOR",
  "AMBASSADOR",
  "PARTNER",
] as const;

export type PublicRoleKey = (typeof PUBLIC_REGISTRATION_ROLES)[number];

export const ROLE_LABELS: Record<RoleKey, string> = {
  STUDENT: "Student",
  MENTOR: "Mentor",
  AMBASSADOR: "Student Ambassador",
  PARTNER: "Industry Partner",
  ADMIN: "Administrator",
};

export const ROLE_DASHBOARD_MAP: Record<RoleKey, string> = {
  STUDENT: "/student/dashboard",
  MENTOR: "/mentor/dashboard",
  ADMIN: "/admin/dashboard",
  AMBASSADOR: "/ambassador/dashboard",
  PARTNER: "/partner/dashboard",
};

export const PROTECTED_ROUTE_RULES: Array<{
  prefix: string;
  allowedRoles: readonly RoleKey[];
}> = [
  { prefix: "/student", allowedRoles: ["STUDENT"] },
  { prefix: "/checkout", allowedRoles: ["STUDENT"] },
  { prefix: "/mentor", allowedRoles: ["MENTOR"] },
  { prefix: "/instructor", allowedRoles: ["MENTOR", "ADMIN"] },
  { prefix: "/admin", allowedRoles: ["ADMIN"] },
  { prefix: "/ambassador/apply", allowedRoles: ["STUDENT", "AMBASSADOR"] },
  { prefix: "/ambassador/dashboard", allowedRoles: ["AMBASSADOR"] },
  { prefix: "/ambassador/activities", allowedRoles: ["AMBASSADOR"] },
  { prefix: "/ambassador/reports", allowedRoles: ["AMBASSADOR"] },
  { prefix: "/ambassador/achievements", allowedRoles: ["AMBASSADOR"] },
  { prefix: "/partner/dashboard", allowedRoles: ["PARTNER"] },
  { prefix: "/notifications", allowedRoles: ROLE_KEYS },
  { prefix: "/messages", allowedRoles: ROLE_KEYS },
  { prefix: "/documents", allowedRoles: ROLE_KEYS },
];

export function isRoleKey(value: unknown): value is RoleKey {
  return (
    typeof value === "string" &&
    (ROLE_KEYS as readonly string[]).includes(value)
  );
}

export function isPublicRegistrationRole(
  value: unknown
): value is PublicRoleKey {
  return (
    typeof value === "string" &&
    (PUBLIC_REGISTRATION_ROLES as readonly string[]).includes(value)
  );
}

export function getDashboardForRole(role: RoleKey): string {
  return ROLE_DASHBOARD_MAP[role];
}

export function matchProtectedRoute(pathname: string) {
  return PROTECTED_ROUTE_RULES.find(
    (rule) =>
      pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );
}

export function canAccessPath(role: RoleKey, pathname: string): boolean {
  const rule = matchProtectedRoute(pathname);
  if (!rule) return true;
  return rule.allowedRoles.includes(role);
}

/**
 * Prevents open-redirect vulnerabilities by allowing only safe relative paths.
 */
export function sanitizeCallbackUrl(
  callbackUrl: string | null | undefined,
  fallbackRole?: RoleKey
): string {
  const fallback = fallbackRole ? getDashboardForRole(fallbackRole) : "/";

  if (!callbackUrl || typeof callbackUrl !== "string") {
    return fallback;
  }

  const trimmed = callbackUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (fallbackRole && !canAccessPath(fallbackRole, parsed.pathname)) {
      return getDashboardForRole(fallbackRole);
    }

    // Never loop back to auth pages after login
    if (
      parsed.pathname === "/login" ||
      parsed.pathname === "/register" ||
      parsed.pathname === "/unauthorized"
    ) {
      return fallback;
    }

    return normalized;
  } catch {
    return fallback;
  }
}
