import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const pub = await prisma.researchPublication.findFirst({
    where: { id, isPublic: true, fileId: { not: null } },
    select: { fileId: true },
  });

  if (!pub?.fileId) {
    return NextResponse.json({ error: "Publication document not found." }, { status: 404 });
  }

  const record = await prisma.storedFile.findUnique({ where: { id: pub.fileId } });
  if (!record) {
    return NextResponse.json({ error: "Document record not found." }, { status: 404 });
  }

  const resolved = path.resolve(UPLOAD_ROOT, path.basename(record.storageKey));
  if (!resolved.startsWith(path.resolve(UPLOAD_ROOT))) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const buffer = await fs.readFile(resolved);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": record.mimeType,
        "Content-Disposition": `inline; filename="${record.originalName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Stored publication file missing." }, { status: 404 });
  }
}
