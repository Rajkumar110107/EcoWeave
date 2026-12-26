import { NextResponse } from "next/server";
import type { EmailDeliveryStatus } from "@prisma/client";
import { authorizeApi } from "@/lib/dal";
import { isEmailProviderConfigured } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim();

  const logs = await prisma.emailLog.findMany({
    where: status && status !== "ALL" ? { status: status as EmailDeliveryStatus } : {},
    select: {
      id: true,
      recipientEmail: true,
      emailType: true,
      subject: true,
      status: true,
      attempts: true,
      errorMessage: true,
      sentAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({
    providerConfigured: isEmailProviderConfigured(),
    logs,
  });
}
