import { NextResponse } from "next/server";
import {
  DEMO_COOKIE_NAME,
  DEMO_SESSION_COOKIE_NAME,
} from "@/lib/demo-shared";
import { getActiveDemoContext } from "@/lib/demo-session";
import { destroyDemoDb } from "@/lib/demo-store";

export async function POST() {
  const ctx = await getActiveDemoContext();
  if (ctx) {
    await destroyDemoDb(ctx.sessionId);
  }

  const response = NextResponse.json({ ok: true, redirectUrl: "/login" });
  const expire = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
    value: "",
  };
  response.cookies.set({ ...expire, name: DEMO_COOKIE_NAME });
  response.cookies.set({ ...expire, name: DEMO_SESSION_COOKIE_NAME });
  return response;
}
