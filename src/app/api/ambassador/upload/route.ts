import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const ALLOWED_MIMES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/png",
  "image/jpeg",
];

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT", "AMBASSADOR", "ADMIN"]);
  if (response) return response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const purpose = String(formData.get("purpose") ?? "ambassador_evidence").slice(0, 40);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!ALLOWED_MIMES.includes(file.type)) {
    return NextResponse.json(
      { error: "Only PDF, DOCX, TXT, PNG, and JPEG files are permitted." },
      { status: 400 }
    );
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be under 5 MB." }, { status: 400 });
  }

  const ext = EXT_BY_MIME[file.type] ?? "";
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(UPLOAD_ROOT, storageKey);

  try {
    await fs.mkdir(UPLOAD_ROOT, { recursive: true });
    await fs.writeFile(fullPath, Buffer.from(await file.arrayBuffer()));
    const safeOriginalName = path
      .basename(file.name)
      .replace(/[^\w.\-\s()]/g, "_")
      .slice(0, 120);

    const record = await prisma.storedFile.create({
      data: {
        userId: user.id,
        purpose,
        originalName: safeOriginalName || `document${ext}`,
        mimeType: file.type,
        sizeBytes: file.size,
        storageKey,
      },
      select: { id: true, originalName: true },
    });

    return NextResponse.json({ file: record, url: `/api/student/files/${record.id}` }, { status: 201 });
  } catch (err) {
    console.error("[ambassador-upload]", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Upload storage unavailable." }, { status: 500 });
  }
}
