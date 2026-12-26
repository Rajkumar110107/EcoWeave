import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { researchPublicationSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchPublicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid publication." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const publishedDate = d.publishedDate ? new Date(d.publishedDate) : null;
  if (publishedDate && Number.isNaN(publishedDate.getTime())) {
    return NextResponse.json({ error: "Invalid publication date." }, { status: 400 });
  }

  const pub = await prisma.researchPublication.create({
    data: {
      title: d.title,
      authors: d.authors,
      abstract: d.abstract,
      domain: d.domain,
      publishedDate,
      references: d.references || null,
      doi: d.doi || null,
      externalUrl: d.externalUrl || null,
      fileId: d.fileId || null,
      isPublic: d.isPublic,
      createdById: admin.id,
    },
    select: { id: true, title: true },
  });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "CREATE_PUBLICATION", publicationId: pub.id, isPublic: d.isPublic },
  });

  return NextResponse.json({ publication: pub, message: "Publication added." }, { status: 201 });
}
