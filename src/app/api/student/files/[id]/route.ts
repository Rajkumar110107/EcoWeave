import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi(["STUDENT", "ADMIN", "MENTOR", "AMBASSADOR"]);
  if (response) return response;

  const { id } = await context.params;
  const record = await prisma.storedFile.findUnique({
    where: { id },
  });

  if (!record) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  // Students and Ambassadors can only ever access their own files
  if ((user.role === "STUDENT" || user.role === "AMBASSADOR") && record.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  // Mentors can only access their own uploads or files belonging to assigned internship/research students
  if (user.role === "MENTOR" && record.userId !== user.id) {
    const [assignedInternship, assignedResearch] = await Promise.all([
      prisma.mentorAssignment.findFirst({
        where: { mentorId: user.id, studentId: record.userId },
        select: { id: true },
      }),
      prisma.researchJoinRequest.findFirst({
        where: {
          studentId: record.userId,
          status: "APPROVED",
          research: { mentorId: user.id },
        },
        select: { id: true },
      }),
    ]);
    if (!assignedInternship && !assignedResearch) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  // Prevent path traversal strictly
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
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return NextResponse.json({ error: "Stored file missing on disk." }, { status: 404 });
  }
}
