import { NextResponse } from "next/server";
import { logAuthEvent } from "@/lib/audit";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { slugifyResearchTitle } from "@/lib/research-helpers";
import { researchProjectUpsertSchema } from "@/lib/validation/research-ambassador";

export async function POST(request: Request) {
  const { user: admin, response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = researchProjectUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid research project data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.mentorId) {
    const mentor = await prisma.user.findFirst({
      where: { id: d.mentorId, role: { key: "MENTOR" } },
      select: { id: true },
    });
    if (!mentor) {
      return NextResponse.json({ error: "Selected mentor was not found." }, { status: 400 });
    }
  }

  const baseSlug = slugifyResearchTitle(d.title);
  const existing = await prisma.researchProject.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const project = await prisma.researchProject.create({
    data: {
      slug,
      title: d.title,
      domain: d.domain,
      summary: d.summary,
      description: d.description,
      objectives: d.objectives || null,
      eligibility: d.eligibility || null,
      durationLabel: d.durationLabel || null,
      participantLimit: d.participantLimit ?? null,
      mentorId: d.mentorId || null,
      status: d.status,
      isPublic: d.isPublic,
      isOpen: d.isOpen,
    },
    select: { id: true, slug: true, title: true },
  });

  await logAuthEvent({
    event: "RESEARCH_ACTION",
    userId: admin.id,
    email: admin.email,
    metadata: { action: "CREATE_PROJECT", projectId: project.id, title: project.title },
  });

  return NextResponse.json({ project, message: "Research project created." }, { status: 201 });
}
