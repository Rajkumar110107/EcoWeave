"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type SelectedAppDTO = {
  applicationId: string;
  studentName: string;
  studentEmail: string;
  internshipTitle: string;
  domain: string;
  currentMentorId: string;
};

type MentorWorkloadDTO = {
  id: string;
  name: string;
  email: string;
  qualification: string;
  assignedStudents: number;
  linkedInternships: number;
};

export function MentorAssignmentsClient({
  selectedApps,
  mentors,
}: {
  selectedApps: SelectedAppDTO[];
  mentors: MentorWorkloadDTO[];
}) {
  const router = useRouter();
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(selectedApps.map((a) => [a.applicationId, a.currentMentorId]))
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleAssign = async (applicationId: string) => {
    const mentorId = choices[applicationId];
    if (!mentorId) {
      setFeedback({ type: "error", text: "Please select a mentor first." });
      return;
    }
    setBusyId(applicationId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/mentor-assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, mentorId }),
      });
      const body = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: body.error ?? "Assignment failed." });
      } else {
        setFeedback({ type: "success", text: body.message ?? "Assigned." });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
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
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Mentor Workload Overview */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
          Mentor Workloads
        </h2>
        {mentors.length === 0 ? (
          <p className="mt-3 text-sm text-secondary">
            No active Mentor accounts registered yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mentors.map((mentor) => (
              <div key={mentor.id} className="rounded-xl border border-border bg-background p-4">
                <p className="font-semibold text-espresso">{mentor.name}</p>
                <p className="text-xs text-secondary">{mentor.qualification || mentor.email}</p>
                <div className="mt-3 flex gap-4 border-t border-border/80 pt-3 text-xs">
                  <span><strong className="text-primary">{mentor.assignedStudents}</strong> students</span>
                  <span><strong className="text-primary">{mentor.linkedInternships}</strong> internships</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Selected Students Assignment Table */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-serif text-[1.5rem] font-semibold text-espresso">
          Assign / Reassign Selected Students
        </h2>
        {selectedApps.length === 0 ? (
          <p className="text-sm text-secondary">
            No students are currently marked Selected. Select applicants under Application Management first.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-secondary">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Internship</th>
                  <th className="py-3 pr-4">Mentor</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {selectedApps.map((app) => (
                  <tr key={app.applicationId}>
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-espresso">{app.studentName}</p>
                      <p className="text-xs text-secondary">{app.studentEmail}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <p className="font-medium text-espresso">{app.internshipTitle}</p>
                      <p className="text-xs text-secondary">{app.domain}</p>
                    </td>
                    <td className="py-4 pr-4">
                      <select
                        value={choices[app.applicationId] ?? ""}
                        onChange={(e) =>
                          setChoices((prev) => ({
                            ...prev,
                            [app.applicationId]: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso"
                      >
                        <option value="">Select mentor</option>
                        {mentors.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.assignedStudents} assigned)
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        disabled={busyId === app.applicationId}
                        onClick={() => handleAssign(app.applicationId)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso disabled:opacity-70"
                      >
                        {busyId === app.applicationId && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        <span>{app.currentMentorId ? "Reassign" : "Assign"}</span>
                      </button>
                    </td>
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
