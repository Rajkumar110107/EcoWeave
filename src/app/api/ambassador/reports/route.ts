import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ambassadorReportSubmitSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["AMBASSADOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorReportSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const campaign = await prisma.ambassadorCampaign.findUnique({
    where: { id: d.campaignId },
    select: { id: true },
  });
  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  if (d.evidenceFileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: d.evidenceFileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Evidence file not found." }, { status: 400 });
    }
  }

  const report = await prisma.ambassadorReport.create({
    data: {
      campaignId: d.campaignId,
      ambassadorId: user.id,
      summary: d.summary,
      eventsOrganized: d.eventsOrganized || null,
      outreachDetails: d.outreachDetails || null,
      campaignResults: d.campaignResults || null,
      participantsCount: d.participantsCount,
      evidenceFileId: d.evidenceFileId || null,
      status: "SUBMITTED",
    },
    select: { id: true },
  });

  return NextResponse.json({ report, message: "Report submitted for admin review." }, { status: 201 });
}
