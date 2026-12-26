import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const ALLOWED_TYPES: Record<string, string[]> = {
  avatar: ["image/jpeg", "image/png", "image/webp"],
  resume: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  deliverable: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/png",
    "image/jpeg",
  ],
  assignment: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ],
};

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

export async function POST(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const purpose = String(formData.get("purpose") ?? "deliverable");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const allowedMimes = ALLOWED_TYPES[purpose];
  if (!allowedMimes) {
    return NextResponse.json({ error: "Unsupported upload purpose." }, { status: 400 });
  }

  if (!allowedMimes.includes(file.type)) {
    return NextResponse.json(
      { error: `File type ${file.type || "unknown"} is not allowed for ${purpose}.` },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File size must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const ext = EXT_BY_MIME[file.type] ?? "";
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(UPLOAD_ROOT, storageKey);

  try {
    await fs.mkdir(UPLOAD_ROOT, { recursive: true });
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

    const safeOriginalName = path
      .basename(file.name)
      .replace(/[^\w.\-\s()]/g, "_")
      .slice(0, 120);

    const record = await prisma.storedFile.create({
      data: {
        userId: user.id,
        purpose,
        originalName: safeOriginalName || `upload${ext}`,
        mimeType: file.type,
        sizeBytes: file.size,
        storageKey,
      },
      select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
    });

    const downloadUrl = `/api/student/files/${record.id}`;

    if (purpose === "avatar") {
      await prisma.userProfile.upsert({
        where: { userId: user.id },
        update: { avatarUrl: downloadUrl },
        create: { userId: user.id, avatarUrl: downloadUrl },
      });
    }

    return NextResponse.json({ file: record, url: downloadUrl }, { status: 201 });
  } catch (error) {
    console.error("[student-upload] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to store uploaded file in this environment." },
      { status: 500 }
    );
  }
}
