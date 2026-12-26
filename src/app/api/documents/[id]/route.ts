import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { dispatchNotification } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { readPrivateFile } from "@/lib/storage";
import { documentReviewSchema } from "@/lib/validation/comms";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const { id } = await context.params;
  const record = await prisma.storedFile.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  let allowed = record.userId === user.id || user.role === "ADMIN";

  if (!allowed && user.role === "MENTOR") {
    const [internAssign, researchAssign] = await Promise.all([
      prisma.mentorAssignment.findFirst({
        where: { mentorId: user.id, studentId: record.userId },
        select: { id: true },
      }),
      prisma.researchJoinRequest.findFirst({
        where: { studentId: record.userId, status: "APPROVED", research: { mentorId: user.id } },
        select: { id: true },
      }),
    ]);
    allowed = Boolean(internAssign || researchAssign);
  }

  if (!allowed) {
    const sharedMessage = await prisma.message.findFirst({
      where: {
        fileId: record.id,
        conversation: { participants: { some: { userId: user.id } } },
      },
      select: { id: true },
    });
    allowed = Boolean(sharedMessage);
  }

  if (!allowed) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const buffer = await readPrivateFile({
      storageKey: record.storageKey,
      storageProvider: record.storageProvider,
    });
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": record.mimeType,
        "Content-Disposition": `inline; filename="${record.originalName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return NextResponse.json({ error: "File could not be retrieved from storage." }, { status: 404 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  const record = await prisma.storedFile.findUnique({
    where: { id },
    include: { user: { select: { id: true, email: true } } },
  });
  if (!record) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = documentReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review update." }, { status: 400 });
  }

  await prisma.storedFile.update({
    where: { id },
    data: {
      verificationStatus: parsed.data.verificationStatus,
      reviewNote: parsed.data.reviewNote || null,
      reviewedById: admin.id,
      reviewedAt: new Date(),
    },
  });

  await dispatchNotification({
    userId: record.user.id,
    recipientEmail: record.user.email,
    category: "GENERAL",
    title: `Document ${parsed.data.verificationStatus}: ${record.originalName}`,
    message:
      parsed.data.reviewNote ||
      `Your uploaded document "${record.originalName}" is now marked ${parsed.data.verificationStatus.toLowerCase()}.`,
    linkHref: "/documents",
  });

  await logAuthEvent({
    event: "DOCUMENT_REVIEWED",
    userId: admin.id,
    email: admin.email,
    metadata: { fileId: id, status: parsed.data.verificationStatus },
  });

  return NextResponse.json({ message: "Document review saved." });
}
