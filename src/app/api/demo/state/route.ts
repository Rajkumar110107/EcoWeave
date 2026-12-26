import { NextResponse } from "next/server";
import { getActiveDemoContext } from "@/lib/demo-session";
import { getDemoDb } from "@/lib/demo-store";

export async function GET() {
  const ctx = await getActiveDemoContext();
  if (!ctx) {
    return NextResponse.json({ error: "Demo session required." }, { status: 401 });
  }
  const db = await getDemoDb(ctx.sessionId);
  return NextResponse.json({ role: ctx.role, db });
}
