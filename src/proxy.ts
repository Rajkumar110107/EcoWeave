import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import {
  canAccessPath,
  getDashboardForRole,
  isRoleKey,
  matchProtectedRoute,
} from "@/lib/auth-shared";

const { auth } = NextAuth(authConfig);

/**
 * Next.js 16 request proxy guarding role-specific dashboards.
 * Note: Server Components and API routes STILL perform full database-backed
 * session and role validation via `src/lib/dal.ts` (defense in depth).
 */
export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  const sessionUser = request.auth?.user;
  const role = isRoleKey(sessionUser?.role) ? sessionUser.role : null;

  // Redirect already authenticated users away from login/register pages
  if (role && (pathname === "/login" || pathname === "/register")) {
    return NextResponse.redirect(
      new URL(getDashboardForRole(role), request.url)
    );
  }

  const protectedRule = matchProtectedRoute(pathname);
  if (!protectedRule) {
    return NextResponse.next();
  }

  if (!sessionUser || !role) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (!canAccessPath(role, pathname)) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/student/:path*",
    "/checkout/:path*",
    "/checkout",
    "/mentor/:path*",
    "/instructor/:path*",
    "/admin/:path*",
    "/ambassador/apply",
    "/ambassador/apply/:path*",
    "/ambassador/dashboard",
    "/ambassador/dashboard/:path*",
    "/ambassador/activities",
    "/ambassador/activities/:path*",
    "/ambassador/reports",
    "/ambassador/reports/:path*",
    "/ambassador/achievements",
    "/ambassador/achievements/:path*",
    "/partner/dashboard/:path*",
    "/notifications",
    "/notifications/:path*",
    "/messages",
    "/messages/:path*",
    "/documents",
    "/documents/:path*",
    "/login",
    "/register",
  ],
};
