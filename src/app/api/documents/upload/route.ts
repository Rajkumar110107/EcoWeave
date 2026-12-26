import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security";
import {
  ALLOWED_UPLOAD_MIMES,
  generateStorageKey,
  MAX_UPLOAD_BYTES,
  sanitizeFilename,
  storePrivateFile,
} from "@/lib/storage";
import { ALLOWED_UPLOAD_CATEGORIES } from "@/lib/validation/comms";

export async function POST(request: Request) {
  const { user, response } = await authorizeApi();
  if (response) return response;

  const limit = checkRateLimit(`doc-upload:${user.id}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Upload rate limit reached. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart upload." }, { status: 400 });
  }

  const file = formData.get("file");
  const rawCategory = String(formData.get("category") ?? "GENERAL").toUpperCase();
  const category = ALLOWED_UPLOAD_CATEGORIES.has(rawCategory) ? rawCategory : "GENERAL";
  const purpose = String(formData.get("purpose") ?? category.toLowerCase()).slice(0, 48);
  const replacesId = formData.get("replacesId") ? String(formData.get("replacesId")) : null;

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!(ALLOWED_UPLOAD_MIMES as readonly string[]).includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported file type: ${file.type || "unknown"}. Permitted: PDF, DOC, DOCX, TXT, PNG, JPEG, WEBP.` },
      { status: 400 }
    );
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File size must be between 1 byte and 10 MB." }, { status: 400 });
  }

  const storageKey = generateStorageKey(file.type);
  const safeOriginalName = sanitizeFilename(file.name, file.type);

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const storageProvider = await storePrivateFile({
      storageKey,
      buffer,
      mimeType: file.type,
    });

    const record = await prisma.storedFile.create({
      data: {
        userId: user.id,
        purpose,
        category,
        originalName: safeOriginalName,
        mimeType: file.type,
        sizeBytes: file.size,
        storageProvider,
        storageKey,
        verificationStatus: user.role === "ADMIN" ? "VERIFIED" : "PENDING",
      },
      select: {
        id: true,
        originalName: true,
        category: true,
        storageProvider: true,
        verificationStatus: true,
        sizeBytes: true,
      },
    });

    if (replacesId) {
      await prisma.storedFile.updateMany({
        where: { id: replacesId, userId: user.id },
        data: { replacedById: record.id },
      });
    }

    return NextResponse.json(
      { file: record, downloadUrl: `/api/documents/${record.id}` },
      { status: 201 }
    );
  } catch (error) {
    console.error("[document-upload] Error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: "Unable to persist uploaded file. Check storage configuration." },
      { status: 500 }
    );
  }
}
