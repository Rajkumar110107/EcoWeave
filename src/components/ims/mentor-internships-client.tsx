"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import { formatDate } from "@/lib/student-helpers";

export type MentorInternshipDTO = {
  id: string;
  title: string;
  domain: string;
  durationLabel: string;
  assignments: Array<{
    id: string;
    studentId: string;
    studentName: string;
    studentEmail: string;
    college: string;
    department: string;
    skills: string;
    completionStatus: string;
    evaluationSubmitted: boolean;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    studentId: string | null;
    dueDate: string | null;
    status: string;
    submissions: Array<{
      id: string;
      studentId: string;
      studentName: string;
      version: number;
      notes: string | null;
      deliverableUrl: string | null;
      fileId: string | null;
      status: string;
      submittedAt: string;
    }>;
  }>;
  milestones: Array<{
    id: string;
    title: string;
    dueDate: string | null;
    status: string;
  }>;
};

export function MentorInternshipsClient({
  internships,
}: {
  internships: MentorInternshipDTO[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(internships[0]?.id ?? "");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Task form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [taskStudentId, setTaskStudentId] = useState("");

  // Milestone form
  const [msTitle, setMsTitle] = useState("");
  const [msDue, setMsDue] = useState("");

  // Review state
  const [reviewText, setReviewText] = useState<Record<string, string>>({});
  const [attendanceMap, setAttendanceMap] = useState<Record<string, string>>({});

  // Evaluation modal
  const [evalAssignmentId, setEvalAssignmentId] = useState<string | null>(null);
  const [techScore, setTechScore] = useState(8);
  const [commScore, setCommScore] = useState(8);
  const [relScore, setRelScore] = useState(8);
  const [evalSummary, setEvalSummary] = useState("");
  const [recommend, setRecommend] = useState(true);

  const current = internships.find((i) => i.id === selectedId) ?? internships[0];
  if (!current) return null;

  const createTask = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("task");
    setFeedback(null);
    const res = await fetch("/api/mentor/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId: current.id,
        studentId: taskStudentId,
        title: taskTitle,
        description: taskDesc,
        dueDate: taskDue,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Task added." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setTaskTitle("");
      setTaskDesc("");
      setTaskDue("");
      router.refresh();
    }
    setBusy(null);
  };

  const createMilestone = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("ms");
    setFeedback(null);
    const res = await fetch("/api/mentor/milestones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        internshipId: current.id,
        title: msTitle,
        dueDate: msDue,
        orderIndex: current.milestones.length + 1,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Milestone added." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setMsTitle("");
      setMsDue("");
      router.refresh();
    }
    setBusy(null);
  };

  const updateMilestoneStatus = async (id: string, status: string) => {
    await fetch(`/api/mentor/milestones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  const reviewSubmission = async (
    submissionId: string,
    status: "APPROVED" | "REVISION_REQUESTED"
  ) => {
    setBusy(`sub-${submissionId}`);
    setFeedback(null);
    const res = await fetch(`/api/mentor/submissions/${submissionId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        content: reviewText[submissionId] ?? "",
        attendanceStatus: attendanceMap[submissionId] || undefined,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Reviewed." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) router.refresh();
    setBusy(null);
  };

  const submitEvaluation = async (e: FormEvent) => {
    e.preventDefault();
    if (!evalAssignmentId) return;
    setBusy("eval");
    setFeedback(null);
    const res = await fetch("/api/mentor/evaluations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignmentId: evalAssignmentId,
        technicalScore: Number(techScore),
        communicationScore: Number(commScore),
        reliabilityScore: Number(relScore),
        overallSummary: evalSummary,
        recommendedForCompletion: recommend,
      }),
    });
    const body = (await res.json()) as { message?: string; error?: string };
    setFeedback(
      res.ok
        ? { type: "success", text: body.message ?? "Evaluation submitted." }
        : { type: "error", text: body.error ?? "Failed." }
    );
    if (res.ok) {
      setEvalAssignmentId(null);
      setEvalSummary("");
      router.refresh();
    }
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {internships.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              item.id === current.id
                ? "border-primary bg-primary text-surface"
                : "border-border bg-surface text-secondary hover:text-espresso"
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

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

      {/* Assigned Students */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
          Assigned Students ({current.assignments.length})
        </h2>
        {current.assignments.length === 0 ? (
          <p className="mt-3 text-sm text-secondary">
            No students have been assigned to you under this internship yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {current.assignments.map((a) => (
              <div key={a.id} className="rounded-xl border border-border bg-background p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-espresso">{a.studentName}</p>
                    <p className="text-xs text-secondary">{a.studentEmail}</p>
                    <p className="mt-1 text-xs text-secondary">
                      {a.college || "—"} {a.department ? `· ${a.department}` : ""}
                    </p>
                  </div>
                  <StatusBadge status={a.completionStatus} />
                </div>
                {a.skills && (
                  <p className="mt-3 text-xs text-espresso/85">
                    <span className="font-semibold text-secondary">Skills:</span> {a.skills}
                  </p>
                )}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setEvalAssignmentId(a.id)}
                    className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-surface hover:bg-espresso"
                  >
                    {a.evaluationSubmitted ? "Update Final Evaluation" : "Submit Final Evaluation"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Evaluation Panel */}
      {evalAssignmentId && (
        <form
          onSubmit={submitEvaluation}
          className="space-y-4 rounded-2xl border border-primary/30 bg-soft-beige/70 p-6"
        >
          <h3 className="font-serif text-[1.45rem] font-semibold text-espresso">
            Final Internship Evaluation
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-secondary">
              Technical (1–10)
              <input type="number" min={1} max={10} value={techScore} onChange={(e) => setTechScore(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-espresso" />
            </label>
            <label className="block text-xs font-semibold text-secondary">
              Communication (1–10)
              <input type="number" min={1} max={10} value={commScore} onChange={(e) => setCommScore(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-espresso" />
            </label>
            <label className="block text-xs font-semibold text-secondary">
              Reliability (1–10)
              <input type="number" min={1} max={10} value={relScore} onChange={(e) => setRelScore(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-espresso" />
            </label>
          </div>
          <textarea
            required
            rows={3}
            value={evalSummary}
            onChange={(e) => setEvalSummary(e.target.value)}
            placeholder="Write a thorough evaluation summary for administrator review..."
            className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-espresso"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-espresso">
            <input type="checkbox" checked={recommend} onChange={(e) => setRecommend(e.target.checked)} className="h-4 w-4 accent-[#5E442F]" />
            <span>Recommend student for internship completion &amp; certificate</span>
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy === "eval"} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
              {busy === "eval" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Submit to Admin</span>
            </button>
            <button type="button" onClick={() => setEvalAssignmentId(null)} className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-espresso">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Create Task & Milestone */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createTask} className="space-y-3 rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">Create Task</h3>
          <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <textarea required rows={2} value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Instructions & expected deliverable..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
            <select value={taskStudentId} onChange={(e) => setTaskStudentId(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso">
              <option value="">All assigned students</option>
              {current.assignments.map((a) => (
                <option key={a.studentId} value={a.studentId}>{a.studentName}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={busy === "task"} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
            Add Task
          </button>
        </form>

        <form onSubmit={createMilestone} className="space-y-3 rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">Add Milestone</h3>
          <input required value={msTitle} onChange={(e) => setMsTitle(e.target.value)} placeholder="Milestone title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-espresso" />
          <input type="date" value={msDue} onChange={(e) => setMsDue(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-espresso" />
          <button type="submit" disabled={busy === "ms"} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface hover:bg-espresso">
            Add Milestone
          </button>

          {current.milestones.length > 0 && (
            <ul className="mt-3 space-y-2 border-t border-border pt-3">
              {current.milestones.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-espresso">{m.title} ({formatDate(m.dueDate)})</span>
                  <select
                    value={m.status}
                    onChange={(e) => updateMilestoneStatus(m.id, e.target.value)}
                    className="rounded border border-border bg-background px-2 py-1 text-[0.7rem]"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </li>
              ))}
            </ul>
          )}
        </form>
      </div>

      {/* Review Submissions */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">
          Tasks &amp; Submission Reviews
        </h2>
        <div className="mt-4 space-y-4">
          {current.tasks.length === 0 ? (
            <p className="text-sm text-secondary">No tasks created yet.</p>
          ) : (
            current.tasks.map((task) => (
              <div key={task.id} className="rounded-xl border border-border bg-background p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-espresso">{task.title}</h3>
                    <p className="text-xs text-secondary">Due: {formatDate(task.dueDate)}</p>
                  </div>
                  <StatusBadge status={task.status} />
                </div>

                {task.submissions.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {task.submissions.map((sub) => (
                      <div key={sub.id} className="rounded-lg border border-border bg-surface p-4 text-xs">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-semibold text-espresso">
                            {sub.studentName} &middot; v{sub.version}
                          </span>
                          <StatusBadge status={sub.status} />
                        </div>
                        {sub.notes && <p className="mt-2 text-secondary">{sub.notes}</p>}
                        <div className="mt-2 flex gap-4">
                          {sub.deliverableUrl && (
                            <a href={sub.deliverableUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                              Deliverable Link
                            </a>
                          )}
                          {sub.fileId && (
                            <a href={`/api/student/files/${sub.fileId}`} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                              Download File
                            </a>
                          )}
                        </div>
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <input
                            value={reviewText[sub.id] ?? ""}
                            onChange={(e) =>
                              setReviewText((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            placeholder="Write mentor feedback..."
                            className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-espresso"
                          />
                          <select
                            value={attendanceMap[sub.id] ?? ""}
                            onChange={(e) =>
                              setAttendanceMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
                          >
                            <option value="">Attendance (opt)</option>
                            <option value="PRESENT">Present</option>
                            <option value="EXCUSED">Excused</option>
                            <option value="ABSENT">Absent</option>
                          </select>
                          <button
                            type="button"
                            disabled={busy === `sub-${sub.id}`}
                            onClick={() => reviewSubmission(sub.id, "APPROVED")}
                            className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-surface hover:bg-espresso"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy === `sub-${sub.id}`}
                            onClick={() => reviewSubmission(sub.id, "REVISION_REQUESTED")}
                            className="rounded-lg border border-border bg-background px-3 py-1.5 font-medium text-[#7D2E22] hover:bg-[#FDF1EE]"
                          >
                            Request Revision
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
