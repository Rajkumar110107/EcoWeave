import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { researchPublicationSchema } from "@/lib/validation/research-ambassador";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchPublicationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const publishedDate =
    d.publishedDate !== undefined
      ? d.publishedDate
        ? new Date(d.publishedDate)
        : null
      : undefined;

  if (publishedDate instanceof Date && Number.isNaN(publishedDate.getTime())) {
    return NextResponse.json({ error: "Invalid publication date." }, { status: 400 });
  }

  await prisma.researchPublication.update({
    where: { id },
    data: {
      ...(d.title !== undefined && { title: d.title }),
      ...(d.authors !== undefined && { authors: d.authors }),
      ...(d.abstract !== undefined && { abstract: d.abstract }),
      ...(d.domain !== undefined && { domain: d.domain }),
      ...(publishedDate !== undefined && { publishedDate }),
      ...(d.references !== undefined && { references: d.references || null }),
      ...(d.doi !== undefined && { doi: d.doi || null }),
      ...(d.externalUrl !== undefined && { externalUrl: d.externalUrl || null }),
      ...(d.fileId !== undefined && { fileId: d.fileId || null }),
      ...(d.isPublic !== undefined && { isPublic: d.isPublic }),
    },
  });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "UPDATE_PUBLICATION", publicationId: id, isPublic: d.isPublic },
  });

  return NextResponse.json({ message: "Publication updated." });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { id } = await context.params;
  await prisma.researchPublication.delete({ where: { id } });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "DELETE_PUBLICATION", publicationId: id },
  });

  return NextResponse.json({ message: "Publication deleted." });
}
