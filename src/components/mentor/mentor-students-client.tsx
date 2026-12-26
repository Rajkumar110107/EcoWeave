"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Lock, Search } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

export type AssignedStudentDTO = {
  assignmentId: string;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  domain: string;
  college: string;
  department: string;
  degree: string;
  academicYear: string;
  skills: string;
  areasOfInterest: string;
  projectsSummary: string;
  applicationStatus: string;
  completionStatus: string;
  attendancePercent: number | null;
  notes: Array<{ id: string; content: string; createdAt: string }>;
};

export function MentorStudentsClient({ students }: { students: AssignedStudentDTO[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const domains = useMemo(
    () => ["ALL", ...Array.from(new Set(students.map((s) => s.domain)))],
    [students]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (domainFilter !== "ALL" && s.domain !== domainFilter) return false;
      if (
        q &&
        !s.studentName.toLowerCase().includes(q) &&
        !s.studentEmail.toLowerCase().includes(q) &&
        !s.college.toLowerCase().includes(q) &&
        !s.skills.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [students, query, domainFilter]);

  const saveNote = async (e: FormEvent, assignmentId: string) => {
    e.preventDefault();
    const content = (draftNotes[assignmentId] ?? "").trim();
    if (!content) return;
    setBusyId(assignmentId);
    setSavedId(null);
    const res = await fetch("/api/mentor/students/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId, content }),
    });
    if (res.ok) {
      setDraftNotes((prev) => ({ ...prev, [assignmentId]: "" }));
      setSavedId(assignmentId);
      router.refresh();
    }
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-surface p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, college, or skills..."
            className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-sm text-espresso"
          />
        </div>
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso"
        >
          {domains.map((d) => (
            <option key={d} value={d}>{d === "ALL" ? "All Domains" : d}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {filtered.map((s) => (
          <article key={s.assignmentId} className="rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-4">
              <div>
                <h2 className="font-serif text-[1.55rem] font-semibold text-espresso">{s.studentName}</h2>
                <p className="text-xs text-secondary">{s.studentEmail}</p>
                <p className="mt-1 text-xs font-medium text-primary">{s.internshipTitle} &middot; {s.domain}</p>
              </div>
              <StatusBadge status={s.completionStatus} />
            </div>

            <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <div><dt className="text-secondary">College</dt><dd className="font-medium text-espresso">{s.college || "—"}</dd></div>
              <div><dt className="text-secondary">Department / Degree</dt><dd className="font-medium text-espresso">{s.department || "—"} {s.degree ? `· ${s.degree}` : ""}</dd></div>
              <div><dt className="text-secondary">Academic Year</dt><dd className="font-medium text-espresso">{s.academicYear || "—"}</dd></div>
              <div><dt className="text-secondary">Attendance</dt><dd className="font-semibold text-primary">{s.attendancePercent !== null ? `${s.attendancePercent}%` : "No records"}</dd></div>
            </dl>

            {(s.skills || s.areasOfInterest) && (
              <div className="mt-4 space-y-1.5 text-xs">
                {s.skills && <p><span className="font-semibold text-secondary">Skills:</span> <span className="text-espresso">{s.skills}</span></p>}
                {s.areasOfInterest && <p><span className="font-semibold text-secondary">Interests:</span> <span className="text-espresso">{s.areasOfInterest}</span></p>}
                {s.projectsSummary && <p><span className="font-semibold text-secondary">Projects:</span> <span className="text-espresso">{s.projectsSummary}</span></p>}
              </div>
            )}

            {/* Private Mentor Notes */}
            <div className="mt-5 rounded-xl border border-border bg-navbar p-4">
              <p className="mb-2 inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-secondary">
                <Lock className="h-3 w-3" />
                Private Mentor Notes (Hidden from Student)
              </p>
              {s.notes.length > 0 && (
                <ul className="mb-3 space-y-2 text-xs">
                  {s.notes.map((n) => (
                    <li key={n.id} className="rounded-lg bg-surface px-3 py-2 text-espresso">
                      <p>{n.content}</p>
                      <span className="mt-0.5 block text-[0.66rem] text-secondary">{formatDate(n.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={(e) => saveNote(e, s.assignmentId)} className="flex gap-2">
                <input
                  value={draftNotes[s.assignmentId] ?? ""}
                  onChange={(e) => setDraftNotes((prev) => ({ ...prev, [s.assignmentId]: e.target.value }))}
                  placeholder="Add private observation..."
                  className="flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-espresso"
                />
                <button
                  type="submit"
                  disabled={busyId === s.assignmentId}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                >
                  {busyId === s.assignmentId ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
                </button>
              </form>
              {savedId === s.assignmentId && (
                <p className="mt-2 inline-flex items-center gap-1 text-[0.7rem] text-primary">
                  <CheckCircle2 className="h-3 w-3" /> Note saved privately.
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
