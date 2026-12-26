import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  DEMO_COOKIE_NAME,
  DEMO_SESSION_COOKIE_NAME,
  isDemoRole,
} from "@/lib/demo-shared";
import {
  generateDemoSessionId,
  signDemoRoleCookie,
  signDemoSessionCookie,
  verifyDemoSessionCookie,
} from "@/lib/demo-session";
import { getDemoDb } from "@/lib/demo-store";

export async function POST(request: Request) {
  let body: { role?: unknown };
  try {
    body = (await request.json()) as { role?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!isDemoRole(body.role)) {
    return NextResponse.json({ error: "Unknown demo role requested." }, { status: 400 });
  }

  const store = await cookies();
  const existingSid = verifyDemoSessionCookie(
    store.get(DEMO_SESSION_COOKIE_NAME)?.value
  );
  const sid = existingSid ?? generateDemoSessionId();
  await getDemoDb(sid);

  const response = NextResponse.json({
    role: body.role,
    redirectUrl: `/demo/${body.role}`,
    demoMode: true,
  });

  const cookieBase = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 2 * 60 * 60,
  };

  response.cookies.set({ ...cookieBase, name: DEMO_COOKIE_NAME, value: signDemoRoleCookie(body.role) });
  response.cookies.set({ ...cookieBase, name: DEMO_SESSION_COOKIE_NAME, value: signDemoSessionCookie(sid) });

  return response;
}
