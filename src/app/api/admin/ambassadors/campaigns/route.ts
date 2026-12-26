import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ambassadorCampaignSchema } from "@/lib/validation/admin";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = ambassadorCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid campaign." },
      { status: 400 }
    );
  }

  const dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: "Invalid due date." }, { status: 400 });
  }

  const campaign = await prisma.ambassadorCampaign.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      region: parsed.data.region || null,
      dueDate,
      status: "ACTIVE",
      createdById: admin.id,
    },
    select: { id: true, title: true },
  });

  return NextResponse.json({ campaign, message: "Campaign created." }, { status: 201 });
}
