import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { recordStudentActivity } from "@/lib/student-activity";
import { studentProfileSchema } from "@/lib/validation/student";

export async function PUT(request: Request) {
  const { user, response } = await authorizeApi(["STUDENT"]);
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = studentProfileSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please check the highlighted profile fields.", fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const profileData = {
    mobileNumber: data.mobileNumber || null,
    college: data.college || null,
    department: data.department || null,
    degree: data.degree || null,
    academicYear: data.academicYear || null,
    skills: data.skills || null,
    areasOfInterest: data.areasOfInterest || null,
    bio: data.bio || null,
    projectsSummary: data.projectsSummary || null,
    experienceSummary: data.experienceSummary || null,
    githubUrl: data.githubUrl || null,
    linkedinUrl: data.linkedinUrl || null,
    website: data.website || null,
  };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { name: data.name },
    }),
    prisma.userProfile.upsert({
      where: { userId: user.id },
      update: profileData,
      create: { userId: user.id, ...profileData },
    }),
  ]);

  await recordStudentActivity({
    studentId: user.id,
    action: "Profile Updated",
    detail: "Updated personal and academic profile details.",
    linkHref: "/student/profile",
  });

  return NextResponse.json({ message: "Profile saved successfully." });
}
