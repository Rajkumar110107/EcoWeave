"use client";

import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import { DemoAnalyticsChart } from "@/components/demo/demo-analytics-chart";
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
import { DEMO_ADMIN_DATA } from "@/lib/demo-data";

export function DemoAdminInteractive({ db, section, busy, runAction }: DemoViewProps) {
  const mentors = db.users.filter((u) => u.role === "MENTOR");
  const [intTitle, setIntTitle] = useState("");
  const [intDomain, setIntDomain] = useState("Artificial Intelligence");
  const [intDesc, setIntDesc] = useState("");
  const [crsTitle, setCrsTitle] = useState("");
  const [crsPrice, setCrsPrice] = useState("0");
  const [mentorPick, setMentorPick] = useState<Record<string, string>>({});
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [emlTo, setEmlTo] = useState("stu-01.demo@example.invalid");
  const [emlSubj, setEmlSubj] = useState("Cohort Reminder");

  if (section === "users") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title={`User Management (${db.users.length} Synthetic Records)`} description="Suspend/reactivate demo identities — production users are never touched." />
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar uppercase tracking-[0.14em] text-secondary">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3"><p className="font-semibold text-espresso">{u.name}</p><p className="text-secondary">{u.email}</p></td>
                  <td className="px-4 py-3 font-mono">{u.role}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3">
                    <button type="button" disabled={busy} onClick={() => void runAction("admin.toggleUserStatus", { userId: u.id })} className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-soft-beige">
                      {u.status === "SUSPENDED" ? "Reactivate" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  if (section === "internships") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Create & Publish Internships" description="Published internships appear immediately in Student Demo → Internships & Apps." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("admin.createInternship", { title: intTitle, domain: intDomain, description: intDesc, status: "PUBLISHED" }).then((ok) => { if (ok) { setIntTitle(""); setIntDesc(""); } }); }} className="mb-5 grid gap-3 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-3">
          <input required value={intTitle} onChange={(e) => setIntTitle(e.target.value)} placeholder="New internship title" className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <input value={intDomain} onChange={(e) => setIntDomain(e.target.value)} placeholder="Domain" className="rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Create &amp; Publish</button>
          <input value={intDesc} onChange={(e) => setIntDesc(e.target.value)} placeholder="Short description (optional)" className="rounded-lg border border-border bg-background px-3 py-2 text-xs sm:col-span-3" />
        </form>
        <div className="space-y-2.5">
          {db.internships.map((i) => (
            <article key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-xs text-secondary">{i.domain} · {i.duration} · {i.openings} openings</p>
                <h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{i.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={i.status} />
                {i.status !== "PUBLISHED" && (
                  <button type="button" onClick={() => void runAction("admin.updateInternshipStatus", { internshipId: i.id, status: "PUBLISHED" })} className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-surface">Publish</button>
                )}
                {i.status === "PUBLISHED" && (
                  <button type="button" onClick={() => void runAction("admin.updateInternshipStatus", { internshipId: i.id, status: "ARCHIVED" })} className="rounded-lg border border-border bg-background px-3 py-1 text-xs">Archive</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "applications") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Review & Process Applications" description="Shortlist, select, assign mentors, reject, or generate watermarked Offer Letter PDFs." />
        <div className="space-y-3">
          {db.applications.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-secondary">{internshipTitle(db, a.internshipId)} · Applied {a.appliedAt}</p>
                  <h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{userName(db, a.studentId)}</h2>
                  <p className="mt-1 text-xs text-secondary">{a.coverNote}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => void runAction("admin.reviewApplication", { applicationId: a.id, status: "SHORTLISTED" })} className="rounded-lg border border-border bg-background px-3 py-1 text-xs font-semibold">Shortlist</button>
                <button type="button" disabled={busy} onClick={() => void runAction("admin.reviewApplication", { applicationId: a.id, status: "SELECTED", mentorId: mentorPick[a.id] || mentors[0]?.id })} className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-surface">Select</button>
                <button type="button" disabled={busy} onClick={() => void runAction("admin.reviewApplication", { applicationId: a.id, status: "REJECTED" })} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1 text-xs font-semibold text-[#6B271D]">Reject</button>
                <button type="button" disabled={busy} onClick={() => void runAction("admin.issueOfferLetter", { applicationId: a.id })} className="rounded-lg border border-primary/40 bg-champagne px-3 py-1 text-xs font-semibold text-espresso">Issue Offer PDF</button>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "assignments") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Assign Mentors" description="Pair selected students with mentors — updates both Student & Mentor demos." />
        <div className="space-y-3">
          {db.applications.filter((a) => a.status !== "REJECTED").map((a) => (
            <article key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div>
                <h2 className="font-serif text-[1.2rem] font-semibold text-espresso">{userName(db, a.studentId)}</h2>
                <p className="text-xs text-secondary">{internshipTitle(db, a.internshipId)} · Current: {a.mentorId ? userName(db, a.mentorId) : "Unassigned"}</p>
              </div>
              <div className="flex items-center gap-2">
                <select value={mentorPick[a.id] ?? a.mentorId ?? mentors[0]?.id ?? ""} onChange={(e) => setMentorPick((p) => ({ ...p, [a.id]: e.target.value }))} className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs">
                  {mentors.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
                </select>
                <button type="button" disabled={busy} onClick={() => void runAction("admin.assignMentor", { applicationId: a.id, mentorId: mentorPick[a.id] ?? mentors[0]?.id })} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface">Assign</button>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "documents") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Offer Letters, Completion Approvals & Certificates" description="Approve mentor-recommended completions and download watermarked demo PDFs." />
        <div className="mb-6 space-y-2.5">
          {db.applications.filter((a) => a.status === "SELECTED").map((a) => (
            <article key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-navbar p-4 text-xs">
              <div>
                <p className="font-semibold text-espresso">{userName(db, a.studentId)} — {internshipTitle(db, a.internshipId)}</p>
                <p className="text-secondary">Completion Status: {a.completionStatus}</p>
              </div>
              <button type="button" disabled={busy} onClick={() => void runAction("admin.approveCompletion", { applicationId: a.id, studentId: a.studentId, title: `${internshipTitle(db, a.internshipId)} — Sample Completion Certificate` })} className="rounded-lg bg-primary px-3.5 py-1.5 font-semibold text-surface">
                Approve &amp; Issue Certificate PDF
              </button>
            </article>
          ))}
        </div>
        <div className="space-y-2.5">
          {db.documents.map((d) => (
            <article key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-4 text-xs">
              <div>
                <p className="font-mono font-semibold text-primary">{d.refCode} · {d.type}</p>
                <p className="font-semibold text-espresso">{d.title} ({userName(db, d.ownerId)})</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={d.status} />
                {d.type !== "UPLOAD" && (
                  <a href={`/api/demo/pdf/${d.id}`} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1 font-semibold text-surface">
                    <Download className="h-3.5 w-3.5" /> PDF
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "courses") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Courses Management" description="Create courses visible immediately in Student & Instructor demos." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("admin.createCourse", { title: crsTitle, priceRupees: Number(crsPrice || 0) }).then((ok) => { if (ok) setCrsTitle(""); }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <input required value={crsTitle} onChange={(e) => setCrsTitle(e.target.value)} placeholder="Course title" className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <input type="number" min={0} value={crsPrice} onChange={(e) => setCrsPrice(e.target.value)} placeholder="Price (INR, 0=Free)" className="w-36 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Add Course</button>
        </form>
        <div className="grid gap-3 md:grid-cols-2">
          {db.courses.map((c) => (
            <article key={c.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex justify-between gap-2"><span className="font-mono text-xs text-secondary">{c.code}</span><StatusBadge status={c.status} /></div>
              <h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{c.title}</h2>
              <p className="text-xs text-secondary">{formatInr(c.priceCents)} · {c.lessons.length} lessons · Instructor: {userName(db, c.instructorId)}</p>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "payments") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Mock Payments & Refunds" description="Simulate refunds without calling Razorpay." />
        <div className="space-y-2.5">
          {db.payments.map((p) => (
            <article key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-4 text-xs">
              <div>
                <p className="font-mono font-semibold text-primary">{p.receiptRef}</p>
                <p className="text-espresso">{userName(db, p.studentId)} · {courseTitle(db, p.courseId)} · {formatInr(p.amountCents)}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={p.status} />
                {p.status === "PAID" && (
                  <button type="button" onClick={() => { if (window.confirm(`Simulate full refund for ${p.receiptRef}?`)) void runAction("admin.refundPayment", { paymentId: p.id }); }} className="rounded-lg border border-[#8E3B2E]/30 bg-[#FDF1EE] px-3 py-1 font-semibold text-[#6B271D]">Simulate Refund</button>
                )}
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "research-ambassadors") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Research Ideas & Ambassador Reviews" description="Approve or request revisions across Research & Ambassador sandboxes." />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2.5">
            <h2 className="font-serif text-[1.3rem] font-semibold text-espresso">Research Ideas</h2>
            {db.researchIdeas.map((i) => (
              <article key={i.id} className="rounded-xl border border-border bg-surface p-4 text-xs">
                <div className="flex justify-between gap-2"><span className="font-semibold text-espresso">{i.title}</span><StatusBadge status={i.status} /></div>
                <p className="mt-1 text-secondary">{userName(db, i.studentId)} · {i.summary}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => void runAction("admin.reviewIdea", { ideaId: i.id, status: "APPROVED" })} className="rounded bg-primary px-2.5 py-1 font-semibold text-surface">Approve</button>
                  <button type="button" onClick={() => void runAction("admin.reviewIdea", { ideaId: i.id, status: "REJECTED" })} className="rounded border border-[#8E3B2E]/30 bg-[#FDF1EE] px-2.5 py-1 text-[#6B271D]">Reject</button>
                </div>
              </article>
            ))}
          </div>
          <div className="space-y-2.5">
            <h2 className="font-serif text-[1.3rem] font-semibold text-espresso">Ambassador Activities &amp; Apps</h2>
            {db.ambassadorActivities.map((a) => (
              <article key={a.id} className="rounded-xl border border-border bg-surface p-4 text-xs">
                <div className="flex justify-between gap-2"><span className="font-semibold text-espresso">{a.title}</span><StatusBadge status={a.status} /></div>
                <p className="mt-1 text-secondary">{a.reportNote ?? "No report submitted yet."}</p>
                {a.status === "SUBMITTED" && (
                  <button type="button" onClick={() => void runAction("admin.reviewAmbassadorActivity", { activityId: a.id, status: "APPROVED" })} className="mt-2 rounded bg-primary px-2.5 py-1 font-semibold text-surface">Approve Report</button>
                )}
              </article>
            ))}
            {db.ambassadorApplications.map((a) => (
              <article key={a.id} className="rounded-xl border border-border bg-navbar p-4 text-xs">
                <div className="flex justify-between gap-2"><span className="font-semibold text-espresso">App: {userName(db, a.studentId)} ({a.college})</span><StatusBadge status={a.status} /></div>
                {a.status === "SUBMITTED" && (
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => void runAction("admin.reviewAmbassadorApp", { appId: a.id, status: "APPROVED" })} className="rounded bg-primary px-2.5 py-1 font-semibold text-surface">Approve</button>
                    <button type="button" onClick={() => void runAction("admin.reviewAmbassadorApp", { appId: a.id, status: "REJECTED" })} className="rounded border border-border bg-surface px-2.5 py-1">Reject</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </>
    );
  }

  if (section === "partners") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Industry Partners" description="Approve partners and publish partner-submitted opportunities." />
        <div className="space-y-2.5">
          {db.users.filter((u) => u.role === "PARTNER").map((p) => (
            <article key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5 text-xs">
              <div><p className="font-serif text-[1.25rem] font-semibold text-espresso">{p.name}</p><p className="text-secondary">{p.orgType} · {p.email}</p></div>
              <StatusBadge status={p.status} />
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "emails") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Simulated Email Dispatch & Announcements" description="Zero real emails are ever sent — preview logs stay inside your demo sandbox." />
        <div className="mb-5 grid gap-4 lg:grid-cols-2">
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("admin.createAnnouncement", { title: annTitle, body: annBody }).then((ok) => { if (ok) { setAnnTitle(""); setAnnBody(""); } }); }} className="space-y-2.5 rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-[1.25rem] font-semibold text-espresso">Publish Announcement</h2>
            <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <textarea required rows={2} value={annBody} onChange={(e) => setAnnBody(e.target.value)} placeholder="Message..." className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Publish</button>
          </form>
          <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("admin.simulateEmail", { to: emlTo, subject: emlSubj }); }} className="space-y-2.5 rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-serif text-[1.25rem] font-semibold text-espresso">Simulate Email Dispatch</h2>
            <input required value={emlTo} onChange={(e) => setEmlTo(e.target.value)} placeholder="Recipient (mock)" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <input required value={emlSubj} onChange={(e) => setEmlSubj(e.target.value)} placeholder="Subject" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs" />
            <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Queue Simulated Email</button>
          </form>
        </div>
        <div className="space-y-2">
          {db.emailLogs.map((e) => (
            <article key={e.id} className="rounded-xl border border-border bg-surface px-4 py-3 text-xs">
              <div className="flex justify-between gap-2"><span className="font-semibold text-espresso">{e.subject} → {e.to}</span><StatusBadge status={e.status} /></div>
              <p className="mt-0.5 text-secondary">{e.bodyPreview} · {e.createdAt}</p>
            </article>
          ))}
        </div>
      </>
    );
  }

  if (section === "audit") {
    return (
      <>
        <DemoHeader eyebrow="Admin Demo" title="Analytics & Demo Audit Logs" description="Every action across all 6 demo roles is logged here inside your isolated sandbox." />
        <div className="mb-5 rounded-2xl border border-border bg-surface p-5"><DemoAnalyticsChart data={DEMO_ADMIN_DATA.analyticsSeries} /></div>
        <div className="space-y-2">
          {db.auditLogs.map((l) => (
            <div key={l.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs">
              <span><strong className="font-mono text-primary">[{l.actorRole}]</strong> {l.action} — {l.detail}</span>
              <span className="text-secondary">{l.createdAt}</span>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <DemoHeader eyebrow="Admin Demo Dashboard" title="Platform Control Sandbox" description="Operate the full EcoWeave workflow safely — zero real production admin privileges granted." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DemoStat label="Demo Users" value={db.users.length} />
        <DemoStat label="Internships" value={db.internships.length} />
        <DemoStat label="Applications" value={db.applications.length} />
        <DemoStat label="Courses" value={db.courses.length} />
        <DemoStat label="Mock Payments" value={db.payments.length} />
        <DemoStat label="Simulated Emails" value={db.emailLogs.length} />
      </div>
      <div className="mt-6 rounded-2xl border border-border bg-surface p-6"><DemoAnalyticsChart data={DEMO_ADMIN_DATA.analyticsSeries} /></div>
    </>
  );
}
