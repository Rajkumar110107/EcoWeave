import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/dal";
import { csvCell } from "@/lib/ims-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { response } = await authorizeApi(["ADMIN"]);
  if (response) return response;

  const apps = await prisma.ambassadorApplication.findMany({
    include: { student: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "Name",
    "Email",
    "College",
    "Department",
    "Academic Year",
    "Region",
    "Status",
    "Submitted At",
  ];
  const rows = apps.map((a) =>
    [
      csvCell(a.student.name ?? ""),
      csvCell(a.student.email),
      csvCell(a.college),
      csvCell(a.department),
      csvCell(a.academicYear),
      csvCell(a.assignedRegion ?? ""),
      csvCell(a.status),
      csvCell(a.createdAt.toISOString()),
    ].join(",")
  );

  return new NextResponse([headers.join(","), ...rows].join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ecoweave-ambassador-applications.csv"',
      "Cache-Control": "no-store",
    },
  });
}
