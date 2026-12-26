import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { mentorProfileSchema } from "@/lib/validation/mentor";

export async function PUT(request: Request) {
  const { user: mentor, response } = await authorizeApi(["MENTOR"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = mentorProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const profileData = {
    mobileNumber: d.mobileNumber || null,
    bio: d.bio || null,
    qualification: d.qualification || null,
    education: d.education || null,
    institution: d.institution || null,
    experienceSummary: d.experienceSummary || null,
    areasOfExpertise: d.areasOfExpertise || null,
    skills: d.skills || null,
    researchExperience: d.researchExperience || null,
    linkedinUrl: d.linkedinUrl || null,
    website: d.website || null,
  };

  await prisma.$transaction([
    prisma.user.update({ where: { id: mentor.id }, data: { name: d.name } }),
    prisma.userProfile.upsert({
      where: { userId: mentor.id },
      update: profileData,
      create: { userId: mentor.id, ...profileData },
    }),
  ]);

  return NextResponse.json({ message: "Mentor profile saved successfully." });
}
