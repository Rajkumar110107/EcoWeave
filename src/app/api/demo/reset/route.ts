import { NextResponse } from "next/server";
import { getActiveDemoContext } from "@/lib/demo-session";
import { resetDemoDb } from "@/lib/demo-store";

export async function POST() {
  const ctx = await getActiveDemoContext();
  if (!ctx) {
    return NextResponse.json({ error: "Demo session required." }, { status: 401 });
  }
  const db = await resetDemoDb(ctx.sessionId);
  return NextResponse.json({ message: "Demo sandbox reset to initial sample data.", db });
}
