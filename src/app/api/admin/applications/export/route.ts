import { NextResponse } from "next/server";
import type { ApplicationStatus } from "@prisma/client";
import { authorizeApi } from "@/lib/dal";
import { csvCell } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const internshipId = searchParams.get("internshipId");

  const validStatuses = new Set([
    "SUBMITTED",
    "UNDER_REVIEW",
    "SHORTLISTED",
    "SELECTED",
    "REJECTED",
    "WITHDRAWN",
  ]);

  const applications = await prisma.internshipApplication.findMany({
    where: {
      ...(status && validStatuses.has(status)
        ? { status: status as ApplicationStatus }
        : {}),
      ...(internshipId ? { internshipId } : {}),
    },
    include: {
      student: {
        select: {
          name: true,
          email: true,
          profile: {
            select: {
              college: true,
              department: true,
              degree: true,
              academicYear: true,
            },
          },
        },
      },
      internship: { select: { title: true, domain: true } },
    },
    orderBy: { submittedAt: "desc" },
  });

  const headers = [
    "Application ID",
    "Student Name",
    "Email",
    "College",
    "Department",
    "Degree",
    "Academic Year",
    "Internship",
    "Domain",
    "Status",
    "Submitted At (UTC)",
    "Decision Note",
  ];

  const rows = applications.map((a) => [
    csvCell(a.id),
    csvCell(a.student.name ?? ""),
    csvCell(a.student.email),
    csvCell(a.student.profile?.college ?? ""),
    csvCell(a.student.profile?.department ?? ""),
    csvCell(a.student.profile?.degree ?? ""),
    csvCell(a.student.profile?.academicYear ?? ""),
    csvCell(a.internship.title),
    csvCell(a.internship.domain),
    csvCell(a.status),
    csvCell(a.submittedAt.toISOString()),
    csvCell(a.decisionNote ?? ""),
  ]);

  const csv = [headers.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ecoweave-applications.csv"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
