import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { csvCell } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";

/**
 * Authorized student export. Never includes passwordHash or internal tokens.
 */
export async function GET() {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const students = await prisma.user.findMany({
    where: { role: { key: "STUDENT" } },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      isActive: true,
      isSuspended: true,
      createdAt: true,
      profile: {
        select: {
          college: true,
          department: true,
          degree: true,
          academicYear: true,
          skills: true,
          areasOfInterest: true,
        },
      },
      _count: {
        select: {
          internshipApplications: true,
          courseEnrollments: true,
          issuedDocuments: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "Student ID",
    "Name",
    "Email",
    "Verified",
    "Active",
    "Suspended",
    "College",
    "Department",
    "Degree",
    "Academic Year",
    "Skills",
    "Areas of Interest",
    "Applications",
    "Courses Enrolled",
    "Documents",
    "Registered At (UTC)",
  ];

  const rows = students.map((s) => [
    csvCell(s.id),
    csvCell(s.name ?? ""),
    csvCell(s.email),
    csvCell(s.emailVerified ? "Yes" : "No"),
    csvCell(s.isActive ? "Yes" : "No"),
    csvCell(s.isSuspended ? "Yes" : "No"),
    csvCell(s.profile?.college ?? ""),
    csvCell(s.profile?.department ?? ""),
    csvCell(s.profile?.degree ?? ""),
    csvCell(s.profile?.academicYear ?? ""),
    csvCell(s.profile?.skills ?? ""),
    csvCell(s.profile?.areasOfInterest ?? ""),
    csvCell(s._count.internshipApplications),
    csvCell(s._count.courseEnrollments),
    csvCell(s._count.issuedDocuments),
    csvCell(s.createdAt.toISOString()),
  ]);

  const csv = [headers.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ecoweave-students.csv"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
