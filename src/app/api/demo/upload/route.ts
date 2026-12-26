import { NextResponse } from "next/server";
import { getActiveDemoContext } from "@/lib/demo-session";
import { getDemoDb, nextDemoId, saveDemoDb, todayIso } from "@/lib/demo-store";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/png",
  "image/jpeg",
]);

/**
 * Simulated file upload strictly for Demo Mode.
 * Validates MIME type & size, records metadata ONLY inside the isolated demo store,
 * and NEVER writes to production disk (`uploads/`) or S3 object storage.
 */
export async function POST(request: Request) {
  const ctx = await getActiveDemoContext();
  if (!ctx) {
    return NextResponse.json({ error: "Demo session required." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload payload." }, { status: 400 });
  }

  const file = formData.get("file");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Select a file first." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only PDF, DOCX, TXT, PNG, and JPEG files are allowed in demo uploads." },
      { status: 400 }
    );
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Demo file must be under 5 MB." }, { status: 400 });
  }

  const safeName = file.name.replace(/[^\w.\-\s()]/g, "_").slice(0, 100) || "demo-file.pdf";
  const db = await getDemoDb(ctx.sessionId);
  const ownerId =
    ctx.role === "ambassador"
      ? db.activeIdentities.ambassadorId
      : ctx.role === "mentor"
        ? db.activeIdentities.mentorId
        : db.activeIdentities.studentId;

  const doc = {
    id: nextDemoId("doc"),
    type: "UPLOAD" as const,
    refCode: `DEMO-UPL-${Date.now().toString(36).toUpperCase()}`,
    title: title || safeName,
    ownerId,
    issuedBy: "Simulated Demo Upload (Not Stored in Prod)",
    fileName: safeName,
    mimeType: file.type,
    sizeBytes: file.size,
    status: "SIMULATED" as const,
    metaLine: `${(file.size / 1024).toFixed(1)} KB · ${file.type}`,
    createdAt: todayIso(),
  };

  db.documents.unshift(doc);
  db.auditLogs.unshift({
    id: nextDemoId("aud"),
    actorRole: ctx.role.toUpperCase(),
    action: "DEMO_UPLOAD_SIMULATED",
    detail: `Simulated upload "${safeName}" (${doc.metaLine}).`,
    createdAt: todayIso(),
  });
  await saveDemoDb(ctx.sessionId, db);

  return NextResponse.json(
    { message: `Simulated upload saved: ${safeName}`, doc, db },
    { status: 201 }
  );
}
