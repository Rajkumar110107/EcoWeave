"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

type StudentSummary = {
  assignmentId: string;
  studentName: string;
  internshipTitle: string;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  excusedCount: number;
};

type AttendanceRow = {
  id: string;
  studentName: string;
  internshipTitle: string;
  sessionTitle: string;
  sessionDate: string;
  status: string;
  participationNote: string | null;
};

export function MentorAttendanceClient({
  summaries,
  records,
}: {
  summaries: StudentSummary[];
  records: AttendanceRow[];
}) {
  const router = useRouter();
  const [assignmentId, setAssignmentId] = useState(summaries[0]?.assignmentId ?? "");
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [status, setStatus] = useState<"PRESENT" | "ABSENT" | "EXCUSED">("PRESENT");
  const [participationNote, setParticipationNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await fetch("/api/mentor/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignmentId,
        sessionTitle,
        sessionDate,
        status,
        participationNote,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Recorded." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setSessionTitle("");
      setParticipationNote("");
      router.refresh();
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border-[#8E3B2E]/30 bg-[#FDF1EE] text-[#6B271D]"
              : "border-primary/25 bg-soft-beige text-espresso"
          }`}
        >
          {feedback.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Attendance Summary */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-serif text-[1.45rem] font-semibold text-espresso">
          Attendance Summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((s) => {
            const pct =
              s.totalSessions > 0
                ? Math.round((s.presentCount / s.totalSessions) * 100)
                : null;
            return (
              <div key={s.assignmentId} className="rounded-xl border border-border bg-background p-4">
                <p className="font-semibold text-espresso">{s.studentName}</p>
                <p className="text-xs text-secondary">{s.internshipTitle}</p>
                <p className="mt-3 font-serif text-2xl font-semibold text-primary">
                  {pct !== null ? `${pct}%` : "—"}
                </p>
                <p className="mt-1 text-[0.72rem] text-secondary">
                  {s.presentCount} Present &middot; {s.excusedCount} Excused &middot; {s.absentCount} Absent
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Record Form */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-serif text-[1.45rem] font-semibold text-espresso">
          Record Attendance / Participation
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <select value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
            {summaries.map((s) => (
              <option key={s.assignmentId} value={s.assignmentId}>
                {s.studentName} — {s.internshipTitle}
              </option>
            ))}
          </select>
          <input required value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} placeholder="Session title (e.g., Week 2 Check-in)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <input required type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <select value={status} onChange={(e) => setStatus(e.target.value as "PRESENT" | "ABSENT" | "EXCUSED")} className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso">
            <option value="PRESENT">Present</option>
            <option value="EXCUSED">Excused</option>
            <option value="ABSENT">Absent</option>
          </select>
          <input value={participationNote} onChange={(e) => setParticipationNote(e.target.value)} placeholder="Participation notes (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso sm:col-span-2" />
        </div>
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          <span>Record Entry</span>
        </button>
      </form>

      {/* History */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-serif text-[1.45rem] font-semibold text-espresso">
          Attendance History
        </h2>
        {records.length === 0 ? (
          <p className="text-sm text-secondary">No attendance entries recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Session</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 text-xs text-secondary">{formatDate(r.sessionDate)}</td>
                    <td className="py-3 pr-4 font-medium text-espresso">{r.studentName}</td>
                    <td className="py-3 pr-4 text-xs text-espresso">{r.sessionTitle}</td>
                    <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
                    <td className="py-3 text-xs text-secondary">{r.participationNote ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
