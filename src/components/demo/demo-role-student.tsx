"use client";

import { useState, type FormEvent } from "react";
import { Download, Loader2, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import {
  courseTitle,
  DemoHeader,
  DemoStat,
  formatInr,
  internshipTitle,
  userName,
  type DemoViewProps,
} from "@/components/demo/demo-shared-ui";

export function DemoStudentInteractive({ db, section, busy, runAction, onRefreshDb }: DemoViewProps) {
  const sid = db.activeIdentities.studentId;
  const me = db.users.find((u) => u.id === sid)!;
  const myApps = db.applications.filter((a) => a.studentId === sid);
  const myTasks = db.tasks.filter((t) => t.studentId === sid);
  const myDocs = db.documents.filter((d) => d.ownerId === sid);
  const myNotifs = db.notifications.filter((n) => n.userId === sid);
  const myPayments = db.payments.filter((p) => p.studentId === sid);
  const myMsgs = db.messages.filter((m) => m.senderId === sid || m.recipientId === sid);
  const mySelectedApp = myApps.find((a) => a.status === "SELECTED");

  // Local form states
  const [name, setName] = useState(me.name);
  const [inst, setInst] = useState(me.institution ?? "");
  const [dept, setDept] = useState(me.department ?? "");
  const [skills, setSkills] = useState(me.skills ?? "");
  const [bio, setBio] = useState(me.bio ?? "");
  const [coverNotes, setCoverNotes] = useState<Record<string, string>>({});
  const [taskNotes, setTaskNotes] = useState<Record<string, string>>({});
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [asgText, setAsgText] = useState<Record<string, string>>({});
  const [payOutcome, setPayOutcome] = useState<"PAID" | "FAILED" | "PENDING">("PAID");
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaDomain, setIdeaDomain] = useState("Sustainable Computing");
  const [ideaSummary, setIdeaSummary] = useState("");
  const [ambCollege, setAmbCollege] = useState(me.institution ?? "");
  const [ambMotivation, setAmbMotivation] = useState("");
  const [msgTo, setMsgTo] = useState(db.activeIdentities.mentorId);
  const [msgBody, setMsgBody] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleSimUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/demo/upload", { method: "POST", body: fd });
      const body = (await res.json()) as { db?: typeof db; message?: string; error?: string };
      if (res.ok && body.db) onRefreshDb(body.db, body.message ?? "Uploaded (simulated).");
      else alert(body.error ?? "Upload rejected.");
    } finally {
      setUploading(false);
    }
  };

  if (section === "profile") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Edit Profile & Academics" description="Changes save to your sandbox session and reflect across Admin & Mentor demos." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("student.updateProfile", { name, institution: inst, department: dept, skills, bio }); }} className="max-w-2xl space-y-4 rounded-2xl border border-border bg-surface p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input value={inst} onChange={(e) => setInst(e.target.value)} placeholder="Institution" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input value={dept} onChange={(e) => setDept(e.target.value)} placeholder="Department" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
            <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          </div>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short academic bio" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-surface hover:bg-espresso">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save Profile
          </button>
        </form>
      </>
    );
  }

  if (section === "applications") {
    const published = db.internships.filter((i) => i.status === "PUBLISHED");
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Browse & Apply for Internships" description="Apply here, then switch to Admin Demo to shortlist, select, assign a mentor & issue an Offer Letter PDF." />
        <div className="grid gap-4 lg:grid-cols-2">
          {published.map((i) => {
            const existing = myApps.find((a) => a.internshipId === i.id);
            return (
              <article key={i.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">{i.domain} · {i.duration} · {i.stipend}</p>
                    <h2 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">{i.title}</h2>
                  </div>
                  {existing && <StatusBadge status={existing.status} />}
                </div>
                <p className="mt-2 text-xs text-secondary">{i.description}</p>
                {existing ? (
                  <p className="mt-3 text-xs font-medium text-primary">
                    Applied {existing.appliedAt} · Mentor: {existing.mentorId ? userName(db, existing.mentorId) : "Pending assignment"}
                  </p>
                ) : (
                  <div className="mt-3 space-y-2">
                    <input
                      value={coverNotes[i.id] ?? ""}
                      onChange={(e) => setCoverNotes((p) => ({ ...p, [i.id]: e.target.value }))}
                      placeholder="Short cover note (e.g. Relevant projects & interest)..."
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void runAction("student.applyInternship", { internshipId: i.id, coverNote: coverNotes[i.id] ?? "Excited to join this EcoWeave demo cohort." })}
                      className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-surface hover:bg-espresso"
                    >
                      Apply Now
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </>
    );
  }

  if (section === "internship") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Active Internship Workspace" description="Track your selected internship, assigned mentor, milestones, and completion status." />
        {!mySelectedApp ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-sm text-secondary">
            No selected internship yet. Apply in Internships &amp; Apps and select yourself in Admin Demo!
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-[1.5rem] font-semibold text-espresso">{internshipTitle(db, mySelectedApp.internshipId)}</h2>
                <p className="text-xs text-secondary">Assigned Mentor: {mySelectedApp.mentorId ? userName(db, mySelectedApp.mentorId) : "Pending"}</p>
              </div>
              <StatusBadge status={mySelectedApp.completionStatus} />
            </div>
            <ul className="space-y-2 border-t border-border pt-4">
              {db.milestones.filter((m) => m.internshipId === mySelectedApp.internshipId).map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2 text-xs">
                  <span className="font-medium text-espresso">{m.title}</span>
                  <span className="flex items-center gap-2 text-secondary">{m.dueDate} <StatusBadge status={m.status} /></span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    );
  }

  if (section === "tasks") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Tasks & Project Submissions" description="Submit deliverables and read grades/feedback posted from Mentor Demo." />
        <div className="space-y-3">
          {myTasks.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-secondary">Due {t.dueDate} · Mentor: {userName(db, t.mentorId)}</p>
                  <h2 className="mt-1 font-serif text-[1.3rem] font-semibold text-espresso">{t.title}</h2>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-1.5 text-xs text-secondary">{t.description}</p>
              {t.grade && <p className="mt-2 text-xs font-semibold text-primary">Grade: {t.grade}</p>}
              {t.feedback && <p className="mt-2 rounded-lg bg-soft-beige p-2.5 text-xs text-espresso"><strong>Mentor Feedback:</strong> {t.feedback}</p>}
              {["TODO", "REVISION_REQUESTED"].includes(t.status) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input value={taskNotes[t.id] ?? ""} onChange={(e) => setTaskNotes((p) => ({ ...p, [t.id]: e.target.value }))} placeholder="Enter submission notes..." className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs" />
                  <button type="button" disabled={busy} onClick={() => void runAction("student.submitTask", { taskId: t.id, submissionNote: taskNotes[t.id] ?? "Submitted deliverable for mentor review." })} className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-surface">Submit Task</button>
                </div>
              )}
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "courses") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Courses, Lessons, Quizzes & Simulated Payments" description="Enrol in free courses directly or simulate PAID / FAILED / PENDING payments on paid courses." />
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-navbar p-3 text-xs">
          <span className="font-semibold text-espresso">Simulated Payment Outcome:</span>
          {(["PAID", "FAILED", "PENDING"] as const).map((o) => (
            <button key={o} type="button" onClick={() => setPayOutcome(o)} className={`rounded-full px-3 py-1 font-semibold ${payOutcome === o ? "bg-primary text-surface" : "border border-border bg-surface text-espresso"}`}>
              {o}
            </button>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          {db.courses.filter((c) => c.status === "PUBLISHED").map((c) => {
            const enr = db.enrollments.find((e) => e.courseId === c.id && e.studentId === sid);
            const pct = enr && c.lessons.length ? Math.round((enr.completedLessonIds.length / c.lessons.length) * 100) : 0;
            const courseAsgs = db.assignments.filter((a) => a.courseId === c.id);
            return (
              <article key={c.id} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">{c.code} · {c.category} · {formatInr(c.priceCents)}</p>
                    <h2 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">{c.title}</h2>
                  </div>
                  {enr && <span className="rounded-full bg-champagne px-2.5 py-0.5 text-[0.66rem] font-bold text-espresso">{pct}%</span>}
                </div>
                {!enr ? (
                  <button type="button" disabled={busy} onClick={() => void runAction("student.enrollCourse", { courseId: c.id, paymentOutcome: payOutcome })} className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-surface">
                    {c.priceCents > 0 ? `Simulate Checkout (${payOutcome})` : "Enroll Free"}
                  </button>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      {c.lessons.map((l) => {
                        const done = enr.completedLessonIds.includes(l.id);
                        return (
                          <button key={l.id} type="button" onClick={() => void runAction("student.toggleLesson", { courseId: c.id, lessonId: l.id })} className={`flex w-full items-center justify-between rounded-lg border px-3 py-1.5 text-left text-xs ${done ? "border-primary/40 bg-soft-beige text-espresso" : "border-border bg-background text-secondary"}`}>
                            <span>{l.title} ({l.duration})</span>
                            <span>{done ? "✓ Done" : "Mark done"}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="rounded-lg border border-border bg-navbar p-3 text-xs">
                      <p className="font-semibold text-espresso">Quiz: {c.quiz.question}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {c.quiz.options.map((opt, idx) => (
                          <button key={opt} type="button" onClick={() => setQuizChoice((p) => ({ ...p, [c.id]: idx }))} className={`rounded border px-2.5 py-1 ${quizChoice[c.id] === idx ? "border-primary bg-primary text-surface" : "border-border bg-surface"}`}>{opt}</button>
                        ))}
                        <button type="button" onClick={() => void runAction("student.submitQuiz", { courseId: c.id, selectedIndex: quizChoice[c.id] ?? 0 })} className="rounded bg-espresso px-3 py-1 font-semibold text-cream">Submit Quiz</button>
                      </div>
                      {enr.quizScore !== undefined && <p className="mt-1.5 font-semibold text-primary">Score: {enr.quizScore}%</p>}
                    </div>
                    {courseAsgs.slice(0, 1).map((a) => (
                      <div key={a.id} className="flex gap-2">
                        <input value={asgText[a.id] ?? ""} onChange={(e) => setAsgText((p) => ({ ...p, [a.id]: e.target.value }))} placeholder={`Submit "${a.title}"...`} className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs" />
                        <button type="button" onClick={() => void runAction("student.submitCourseAssignment", { assignmentId: a.id, text: asgText[a.id] ?? "Completed demo assignment." })} className="rounded-lg border border-border bg-surface px-3 py-1 text-xs font-semibold">Send</button>
                      </div>
                    ))}
                  </>
                )}
              </article>
            );
          })}
        </div>
      </>
    );
  }

  if (section === "payments") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Payments & Receipts (Simulated)" description="Zero real Razorpay charges ever occur in Demo Mode." />
        <div className="space-y-3">
          {myPayments.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-surface p-8 text-sm text-secondary">No simulated payments yet. Enrol in a paid course under Courses &amp; Quizzes!</p>
          ) : myPayments.map((p) => {
            const receiptDoc = db.documents.find((d) => d.refCode === p.receiptRef);
            return (
              <article key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
                <div>
                  <p className="font-mono text-xs font-semibold text-primary">{p.receiptRef}</p>
                  <p className="text-sm font-semibold text-espresso">{courseTitle(db, p.courseId)} · {formatInr(p.amountCents)}</p>
                  <p className="text-xs text-secondary">{p.createdAt}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} />
                  {receiptDoc && (
                    <a href={`/api/demo/pdf/${receiptDoc.id}`} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">
                      <Download className="h-3.5 w-3.5" /> Receipt PDF
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </>
    );
  }

  if (section === "research") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Research Projects & Idea Bank" description="Submit ideas here and review them inside Admin Demo." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("student.submitIdea", { title: ideaTitle, domain: ideaDomain, summary: ideaSummary }).then((ok) => { if (ok) { setIdeaTitle(""); setIdeaSummary(""); } }); }} className="mb-6 space-y-3 rounded-2xl border border-border bg-surface p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required value={ideaTitle} onChange={(e) => setIdeaTitle(e.target.value)} placeholder="New research idea title" className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <input value={ideaDomain} onChange={(e) => setIdeaDomain(e.target.value)} placeholder="Domain" className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          </div>
          <textarea required rows={2} value={ideaSummary} onChange={(e) => setIdeaSummary(e.target.value)} placeholder="Summary of problem & proposed solution..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Submit Idea</button>
        </form>
        <div className="space-y-3">
          {db.researchIdeas.filter((i) => i.studentId === sid).map((i) => (
            <article key={i.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex justify-between gap-2"><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{i.title}</h2><StatusBadge status={i.status} /></div>
              <p className="mt-1 text-xs text-secondary">{i.domain} · {i.summary}</p>
              {i.reviewNote && <p className="mt-2 rounded bg-soft-beige p-2 text-xs text-espresso"><strong>Review:</strong> {i.reviewNote}</p>}
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "ambassador") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Apply for Student Ambassador" description="Submit an application here and approve it in Admin Demo." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("student.applyAmbassador", { college: ambCollege, motivation: ambMotivation }).then((ok) => { if (ok) setAmbMotivation(""); }); }} className="max-w-xl space-y-3 rounded-2xl border border-border bg-surface p-6">
          <input required value={ambCollege} onChange={(e) => setAmbCollege(e.target.value)} placeholder="Institution / College" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <textarea required rows={3} value={ambMotivation} onChange={(e) => setAmbMotivation(e.target.value)} placeholder="Why would you like to lead campus initiatives?" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-surface">Submit Application</button>
        </form>
      </>
    );
  }

  if (section === "documents" || section === "certificates") {
    const list = section === "certificates" ? myDocs.filter((d) => d.type === "CERTIFICATE") : myDocs;
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title={section === "certificates" ? "Sample Certificates (Watermarked PDF)" : "Documents, Offer Letters & Simulated Uploads"} description="Every PDF carries a visible DEMO watermark and zero official credential validity." />
        {section === "documents" && (
          <label className="mb-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-navbar px-4 py-3 text-xs font-semibold text-espresso hover:bg-soft-beige">
            <Upload className="h-4 w-4 text-primary" />
            <span>{uploading ? "Simulating upload..." : "Simulate Document Upload (PDF/DOCX/TXT/Image, max 5 MB)"}</span>
            <input type="file" accept=".pdf,.docx,.txt,.png,.jpg" className="hidden" onChange={(e) => void handleSimUpload(e.target.files?.[0] ?? null)} />
          </label>
        )}
        <div className="space-y-3">
          {list.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border bg-surface p-8 text-sm text-secondary">No documents yet. Ask Admin Demo to issue an Offer Letter or Certificate!</p>
          ) : list.map((d) => (
            <article key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="font-mono text-xs font-semibold text-primary">{d.refCode} · {d.type}</p>
                <h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{d.title}</h2>
                <p className="text-xs text-secondary">{d.createdAt} · {d.metaLine}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={d.status} />
                {d.type !== "UPLOAD" && (
                  <a href={`/api/demo/pdf/${d.id}`} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface hover:bg-espresso">
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "messages") {
    return (
      <>
        <DemoHeader eyebrow="Student Demo" title="Messages" description="Send messages directly to Mentor Demo or Admin Demo." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("student.sendMessage", { recipientId: msgTo, body: msgBody }).then((ok) => { if (ok) setMsgBody(""); }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <select value={msgTo} onChange={(e) => setMsgTo(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            <option value={db.activeIdentities.mentorId}>Dr. Meera Nair (Mentor Demo)</option>
            <option value={db.activeIdentities.adminId}>Nandini Bose (Admin Demo)</option>
          </select>
          <input required value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Write a message..." className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Send</button>
        </form>
        <div className="space-y-2.5">
          {myMsgs.map((m) => (
            <article key={m.id} className={`rounded-xl border p-4 text-xs ${m.senderId === sid ? "border-primary/30 bg-soft-beige" : "border-border bg-surface"}`}>
              <p className="font-semibold text-secondary">{userName(db, m.senderId)} → {userName(db, m.recipientId)} · {m.createdAt}</p>
              <p className="mt-1 text-sm text-espresso">{m.body}</p>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "notifications") {
    return (
      <>
        <div className="mb-4 flex items-center justify-between">
          <DemoHeader eyebrow="Student Demo" title="Notifications" description="Live updates from actions taken in Admin, Mentor & Instructor demos." />
          <button type="button" onClick={() => void runAction("student.markNotificationsRead")} className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-espresso">Mark all read</button>
        </div>
        <div className="space-y-2.5">
          {myNotifs.map((n) => (
            <article key={n.id} className={`rounded-xl border p-4 text-xs ${n.isRead ? "border-border bg-surface" : "border-primary/40 bg-navbar"}`}>
              <p className="uppercase tracking-[0.12em] text-secondary">{n.category} · {n.createdAt}</p>
              <p className="mt-1 font-serif text-[1.15rem] font-semibold text-espresso">{n.title}</p>
              <p className="mt-0.5 text-secondary">{n.message}</p>
            </article>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <DemoHeader eyebrow="Student Demo Dashboard" title={`Welcome, ${me.name}`} description={`${me.institution ?? ""} · ${me.department ?? ""}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DemoStat label="Applications" value={myApps.length} />
        <DemoStat label="Active Tasks" value={myTasks.length} />
        <DemoStat label="Unread Alerts" value={myNotifs.filter((n) => !n.isRead).length} />
        <DemoStat label="Documents & PDFs" value={myDocs.length} />
      </div>
      <div className="mt-6 rounded-2xl border border-border bg-surface p-6 text-sm text-secondary">
        Try the interconnected workflow: apply in <strong>Internships &amp; Apps</strong>, switch to <strong>Admin Demo</strong> via the top bar, approve/assign a mentor, and download your watermarked Offer Letter PDF back here!
      </div>
    </>
  );
}
