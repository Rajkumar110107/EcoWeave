import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { notificationPreferenceSchema } from "@/lib/validation/comms";

const DEFAULTS = {
  inAppEnabled: true,
  emailEnabled: true,
  internshipEmails: true,
  courseEmails: true,
  researchEmails: true,
  ambassadorEmails: true,
  messageEmails: true,
  announcementEmails: true,
};

export async function GET() {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const pref = await prisma.notificationPreference.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({ preferences: pref ?? DEFAULTS });
}

export async function PUT(request: Request) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = notificationPreferenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preference values." }, { status: 400 });
  }

  const updated = await prisma.notificationPreference.upsert({
    where: { userId: user.id },
    update: parsed.data,
    create: { userId: user.id, ...parsed.data },
  });

  return NextResponse.json({ preferences: updated, message: "Preferences saved." });
}
