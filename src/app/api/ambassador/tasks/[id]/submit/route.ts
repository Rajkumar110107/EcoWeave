import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { ambassadorTaskSubmitSchema } from "@/lib/validation/research-ambassador";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await authorizeApi(["AMBASSADOR"]);
  if (response) return response;

  const { id } = await context.params;
  const task = await prisma.ambassadorTask.findUnique({
    where: { id },
    select: { id: true, ambassadorId: true, status: true },
  });
  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }
  if (task.ambassadorId && task.ambassadorId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = ambassadorTaskSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 }
    );
  }

  if (parsed.data.evidenceFileId) {
    const owned = await prisma.storedFile.findFirst({
      where: { id: parsed.data.evidenceFileId, userId: user.id },
      select: { id: true },
    });
    if (!owned) {
      return NextResponse.json({ error: "Evidence file not found." }, { status: 400 });
    }
  }

  await prisma.ambassadorTask.update({
    where: { id },
    data: {
      ambassadorId: task.ambassadorId ?? user.id,
      submissionNote: parsed.data.submissionNote,
      evidenceFileId: parsed.data.evidenceFileId || null,
      status: "SUBMITTED",
    },
  });

  return NextResponse.json({ message: "Task report submitted for review." });
}
