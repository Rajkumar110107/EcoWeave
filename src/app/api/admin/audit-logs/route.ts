import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

/**
 * Strictly ADMIN-only endpoint exposing recent authentication audit events.
 */
export async function GET() {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const logs = await prisma.authAuditLog.findMany({
    take: 50,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      event: true,
      email: true,
      ipAddress: true,
      createdAt: true,
      metadata: true,
    },
  });

  return NextResponse.json({ logs });
}
