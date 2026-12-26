"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";

type StudentRow = {
  id: string;
  name: string;
  email: string;
  college: string;
  department: string;
  degree: string;
  academicYear: string;
  skills: string;
  emailVerified: boolean;
  isSuspended: boolean;
  applications: number;
  courses: number;
  documents: number;
  certificates: number;
};

export function AdminStudentsClient({ students }: { students: StudentRow[] }) {
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");

  const years = useMemo(
    () => ["ALL", ...Array.from(new Set(students.map((s) => s.academicYear).filter(Boolean)))],
    [students]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (yearFilter !== "ALL" && s.academicYear !== yearFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.email.toLowerCase().includes(q) &&
        !s.college.toLowerCase().includes(q) &&
        !s.skills.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, query, yearFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="flex flex-1 flex-wrap gap-2.5">
          <div className="relative min-w-[210px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, email, college, skills..."
              className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-xs text-espresso"
            />
          </div>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
            {years.map((y) => (
              <option key={y} value={y}>{y === "ALL" ? "All Academic Years" : y}</option>
            ))}
          </select>
        </div>
        <a
          href="/api/admin/students/export"
          className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-soft-beige px-4 py-2 text-xs font-semibold text-espresso hover:bg-champagne/80"
        >
          <Download className="h-3.5 w-3.5 text-primary" />
          <span>Export CSV</span>
        </a>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Academics</th>
                <th className="py-3 pr-4">Skills</th>
                <th className="py-3 pr-4">Apps</th>
                <th className="py-3 pr-4">Courses</th>
                <th className="py-3 pr-4">Docs / Certs</th>
                <th className="py-3">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-secondary">
                    No student records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-espresso">{s.name || "—"}</p>
                      <p className="text-xs text-secondary">{s.email}</p>
                    </td>
                    <td className="py-4 pr-4 text-xs text-secondary">
                      <p className="text-espresso">{s.college || "—"}</p>
                      <p>{s.department || "—"} {s.degree ? `· ${s.degree}` : ""} {s.academicYear ? `· ${s.academicYear}` : ""}</p>
                    </td>
                    <td className="max-w-[180px] truncate py-4 pr-4 text-xs text-secondary">
                      {s.skills || "—"}
                    </td>
                    <td className="py-4 pr-4 text-xs font-semibold text-espresso">{s.applications}</td>
                    <td className="py-4 pr-4 text-xs font-semibold text-espresso">{s.courses}</td>
                    <td className="py-4 pr-4 text-xs text-secondary">{s.documents} / {s.certificates}</td>
                    <td className="py-4">
                      <StatusBadge status={s.isSuspended ? "REJECTED" : s.emailVerified ? "APPROVED" : "PENDING"} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
