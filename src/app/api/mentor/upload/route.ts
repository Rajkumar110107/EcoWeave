import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const ALLOWED: Record<string, string[]> = {
  avatar: ["image/jpeg", "image/png", "image/webp"],
  resource: [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
  ],
};

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "text/plain": ".txt",
};

export async function POST(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const purpose = String(formData.get("purpose") ?? "avatar");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const allowed = ALLOWED[purpose];
  if (!allowed || !allowed.includes(file.type)) {
    return NextResponse.json(
      { error: `File type ${file.type || "unknown"} is not allowed for ${purpose}.` },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be under 5 MB." }, { status: 400 });
  }

  const ext = EXT_MAP[file.type] ?? "";
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(UPLOAD_ROOT, storageKey);

  try {
    await fs.mkdir(UPLOAD_ROOT, { recursive: true });
    await fs.writeFile(fullPath, Buffer.from(await file.arrayBuffer()));

    const safeName = path
      .basename(file.name)
      .replace(/[^\w.\-\s()]/g, "_")
      .slice(0, 120);

    const record = await prisma.storedFile.create({
      data: {
        userId: mentor.id,
        purpose,
        originalName: safeName || `upload${ext}`,
        mimeType: file.type,
        sizeBytes: file.size,
        storageKey,
      },
      select: { id: true, originalName: true },
    });

    const url = `/api/student/files/${record.id}`;
    if (purpose === "avatar") {
      await prisma.userProfile.upsert({
        where: { userId: mentor.id },
        update: { avatarUrl: url },
        create: { userId: mentor.id, avatarUrl: url },
      });
    }

    return NextResponse.json({ file: record, url }, { status: 201 });
  } catch (error) {
    console.error("[mentor-upload] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
