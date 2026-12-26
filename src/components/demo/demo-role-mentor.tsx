"use client";

import { useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/student/student-ui";
import {
  DemoHeader,
  DemoStat,
  internshipTitle,
  userName,
  type DemoViewProps,
} from "@/components/demo/demo-shared-ui";

export function DemoMentorInteractive({ db, section, busy, runAction }: DemoViewProps) {
  const mid = db.activeIdentities.mentorId;
  const me = db.users.find((u) => u.id === mid)!;
  const assignedApps = db.applications.filter((a) => a.mentorId === mid || a.status === "SELECTED");
  const myTasks = db.tasks.filter((t) => t.mentorId === mid);
  const myMsgs = db.messages.filter((m) => m.senderId === mid || m.recipientId === mid);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskStudent, setTaskStudent] = useState(db.activeIdentities.studentId);
  const [taskDue, setTaskDue] = useState("2027-01-15");
  const [msTitle, setMsTitle] = useState("");
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [gradeMap, setGradeMap] = useState<Record<string, string>>({});
  const [attSession, setAttSession] = useState("Cohort Check-in");
  const [attStatus, setAttStatus] = useState<"PRESENT" | "ABSENT" | "EXCUSED">("PRESENT");
  const [evalAppId, setEvalAppId] = useState(assignedApps[0]?.id ?? "");
  const [evalSummary, setEvalSummary] = useState("");
  const [evalRec, setEvalRec] = useState(true);
  const [msgBody, setMsgBody] = useState("");

  if (section === "students") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Assigned Students" description="Click any student workflow to assign tasks or evaluate." />
        <div className="space-y-3">
          {assignedApps.map((a) => {
            const stu = db.users.find((u) => u.id === a.studentId);
            return (
              <article key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
                <div>
                  <h2 className="font-serif text-[1.3rem] font-semibold text-espresso">{stu?.name ?? a.studentId}</h2>
                  <p className="text-xs text-secondary">{internshipTitle(db, a.internshipId)} · {stu?.department} · {stu?.skills}</p>
                </div>
                <StatusBadge status={a.completionStatus} />
              </article>
            );
          })}
        </div>
      </>
    );
  }

  if (section === "tasks") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Create Tasks & Milestones" description="Tasks created here immediately appear inside Student Demo → Tasks & Submissions." />
        <div className="grid gap-5 lg:grid-cols-2">
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("mentor.createTask", { title: taskTitle, studentId: taskStudent, dueDate: taskDue }).then((ok) => { if (ok) setTaskTitle(""); }); }} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-[1.3rem] font-semibold text-espresso">Assign Task</h2>
            <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <div className="grid gap-2 sm:grid-cols-2">
              <select value={taskStudent} onChange={(e) => setTaskStudent(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
                {db.users.filter((u) => u.role === "STUDENT").slice(0, 6).map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
              </select>
              <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            </div>
            <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Assign Task</button>
          </form>

          <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("mentor.createMilestone", { title: msTitle }).then((ok) => { if (ok) setMsTitle(""); }); }} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-[1.3rem] font-semibold text-espresso">Add Milestone</h2>
            <input required value={msTitle} onChange={(e) => setMsTitle(e.target.value)} placeholder="Milestone title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Add Milestone</button>
            <ul className="space-y-1 pt-2 text-xs">{db.milestones.map((m) => (<li key={m.id} className="flex justify-between rounded bg-background px-3 py-1.5"><span>{m.title}</span><StatusBadge status={m.status} /></li>))}</ul>
          </form>
        </div>
      </>
    );
  }

  if (section === "submissions") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Review Submissions & Grade" description="Approve, request revisions, and post feedback straight to Student Demo." />
        <div className="space-y-3">
          {myTasks.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-secondary">{userName(db, t.studentId)} · Due {t.dueDate}</p>
                  <h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{t.title}</h2>
                </div>
                <StatusBadge status={t.status} />
              </div>
              {t.submissionNote && <p className="mt-2 rounded bg-background p-2.5 text-xs text-espresso"><strong>Submission:</strong> {t.submissionNote}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <input value={gradeMap[t.id] ?? t.grade ?? ""} onChange={(e) => setGradeMap((p) => ({ ...p, [t.id]: e.target.value }))} placeholder="Grade (e.g. 92/100)" className="w-32 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs" />
                <input value={feedbackMap[t.id] ?? t.feedback ?? ""} onChange={(e) => setFeedbackMap((p) => ({ ...p, [t.id]: e.target.value }))} placeholder="Constructive feedback..." className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs" />
                <button type="button" disabled={busy} onClick={() => void runAction("mentor.reviewSubmission", { taskId: t.id, status: "APPROVED", grade: gradeMap[t.id] || "90/100", feedback: feedbackMap[t.id] || "Approved — solid work!" })} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Approve</button>
                <button type="button" disabled={busy} onClick={() => void runAction("mentor.reviewSubmission", { taskId: t.id, status: "REVISION_REQUESTED", feedback: feedbackMap[t.id] || "Please revise and resubmit." })} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1.5 text-xs font-semibold text-[#6B271D]">Request Revision</button>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "attendance") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Attendance Log" description="Record participation for demo cohort sessions." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("mentor.recordAttendance", { sessionTitle: attSession, status: attStatus }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <input value={attSession} onChange={(e) => setAttSession(e.target.value)} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <select value={attStatus} onChange={(e) => setAttStatus(e.target.value as typeof attStatus)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <option value="PRESENT">Present</option>
            <option value="EXCUSED">Excused</option>
            <option value="ABSENT">Absent</option>
          </select>
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Record</button>
        </form>
        <div className="space-y-2">{db.attendance.map((a) => (<div key={a.id} className="flex justify-between rounded-xl border border-border bg-surface px-4 py-3 text-xs"><span>{userName(db, a.studentId)} · {a.sessionTitle} ({a.date})</span><StatusBadge status={a.status} /></div>))}</div>
      </>
    );
  }

  if (section === "evaluations") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Evaluations & Completion Recommendations" description="Recommend completion here — then approve & issue the watermarked Certificate PDF in Admin Demo!" />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("mentor.submitEvaluation", { applicationId: evalAppId, summary: evalSummary, recommended: evalRec }).then((ok) => { if (ok) setEvalSummary(""); }); }} className="mb-6 space-y-3 rounded-2xl border border-border bg-surface p-5">
          <select value={evalAppId} onChange={(e) => setEvalAppId(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs">
            {assignedApps.map((a) => (<option key={a.id} value={a.id}>{userName(db, a.studentId)} — {internshipTitle(db, a.internshipId)}</option>))}
          </select>
          <textarea required rows={2} value={evalSummary} onChange={(e) => setEvalSummary(e.target.value)} placeholder="Final qualitative evaluation..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={evalRec} onChange={(e) => setEvalRec(e.target.checked)} /> Recommend for internship completion certificate</label>
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Submit Evaluation</button>
        </form>
        <div className="space-y-2">{db.evaluations.map((ev) => (<article key={ev.id} className="rounded-xl border border-border bg-surface p-4 text-xs"><p className="font-semibold text-espresso">{userName(db, ev.studentId)} · Tech {ev.technical}/10 · Comm {ev.communication}/10 · {ev.recommended ? "Recommended" : "Saved"}</p><p className="mt-1 text-secondary">{ev.summary}</p></article>))}</div>
      </>
    );
  }

  if (section === "messages") {
    return (
      <>
        <DemoHeader eyebrow="Mentor Demo" title="Messages" description="Send feedback messages directly to Student Demo." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("mentor.sendMessage", { recipientId: db.activeIdentities.studentId, body: msgBody }).then((ok) => { if (ok) setMsgBody(""); }); }} className="mb-4 flex gap-2 rounded-2xl border border-border bg-surface p-4">
          <input required value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Write message to Aarav Kulkarni..." className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Send</button>
        </form>
        <div className="space-y-2">{myMsgs.map((m) => (<article key={m.id} className="rounded-xl border border-border bg-surface p-4 text-xs"><p className="font-semibold text-secondary">{userName(db, m.senderId)} → {userName(db, m.recipientId)}</p><p className="mt-1 text-sm text-espresso">{m.body}</p></article>))}</div>
      </>
    );
  }

  return (
    <>
      <DemoHeader eyebrow="Mentor Demo Dashboard" title={`Welcome, ${me.name}`} description="Manage assigned demo mentees, tasks, submissions, attendance, and completion recommendations." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DemoStat label="Assigned Mentees" value={assignedApps.length} />
        <DemoStat label="Pending Reviews" value={myTasks.filter((t) => t.status === "SUBMITTED").length} />
        <DemoStat label="Attendance Logs" value={db.attendance.length} />
        <DemoStat label="Evaluations" value={db.evaluations.length} />
      </div>
    </>
  );
}
