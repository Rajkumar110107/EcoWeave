"use client";

import { useState, type FormEvent } from "react";
import { Download, Upload } from "lucide-react";
import { StatusBadge } from "@/components/student/student-ui";
import {
  courseTitle,
  DemoHeader,
  DemoStat,
  userName,
  type DemoViewProps,
} from "@/components/demo/demo-shared-ui";

export function DemoAmbassadorInteractive({ db, section, busy, runAction, onRefreshDb }: DemoViewProps) {
  const aid = db.activeIdentities.ambassadorId;
  const me = db.users.find((u) => u.id === aid)!;
  const myActs = db.ambassadorActivities.filter((a) => a.ambassadorId === aid);
  const myDocs = db.documents.filter((d) => d.ownerId === aid);
  const myNotifs = db.notifications.filter((n) => n.userId === aid);

  const [inst, setInst] = useState(me.institution ?? "");
  const [region, setRegion] = useState(me.region ?? "");
  const [reportMap, setReportMap] = useState<Record<string, string>>({});
  const [countMap, setCountMap] = useState<Record<string, string>>({});

  const simEvidence = async (file: File | null) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/demo/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { db?: typeof db; message?: string; error?: string };
    if (res.ok && data.db) onRefreshDb(data.db, data.message ?? "Evidence uploaded (simulated).");
  };

  if (section === "profile") {
    return (
      <>
        <DemoHeader eyebrow="Ambassador Demo" title="Edit Profile" description="Updates apply inside your demo session." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("ambassador.updateProfile", { institution: inst, region }); }} className="max-w-lg space-y-3 rounded-2xl border border-border bg-surface p-6">
          <input required value={inst} onChange={(e) => setInst(e.target.value)} placeholder="Institution" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <input required value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Region" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Save Profile</button>
        </form>
      </>
    );
  }
  if (section === "activities") {
    return (
      <>
        <DemoHeader eyebrow="Ambassador Demo" title="Activities, Reports & Simulated Evidence" description="Submit activity reports here, then approve them inside Admin Demo!" />
        <label className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-navbar px-4 py-2.5 text-xs font-semibold text-espresso">
          <Upload className="h-4 w-4 text-primary" /> Simulate Evidence Upload
          <input type="file" accept=".pdf,.png,.jpg,.txt" className="hidden" onChange={(e) => void simEvidence(e.target.files?.[0] ?? null)} />
        </label>
        <div className="space-y-3">
          {myActs.map((a) => (
            <article key={a.id} className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex justify-between gap-2"><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{a.title}</h2><StatusBadge status={a.status} /></div>
              <p className="mt-1 text-xs text-secondary">Due {a.dueDate}</p>
              {a.adminFeedback && <p className="mt-2 rounded bg-soft-beige p-2 text-xs"><strong>Admin Feedback:</strong> {a.adminFeedback}</p>}
              {a.status === "TODO" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input value={reportMap[a.id] ?? ""} onChange={(e) => setReportMap((p) => ({ ...p, [a.id]: e.target.value }))} placeholder="Activity summary..." className="min-w-[180px] flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs" />
                  <input type="number" min={0} value={countMap[a.id] ?? "20"} onChange={(e) => setCountMap((p) => ({ ...p, [a.id]: e.target.value }))} className="w-24 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs" />
                  <button type="button" disabled={busy} onClick={() => void runAction("ambassador.submitActivityReport", { activityId: a.id, reportNote: reportMap[a.id] || "Hosted reading circle in demo.", participantsCount: Number(countMap[a.id] || 20) })} className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-surface">Submit Report</button>
                </div>
              )}
            </article>
          ))}
        </div>
      </>
    );
  }
  if (section === "achievements") {
    return (
      <>
        <DemoHeader eyebrow="Ambassador Demo" title="Achievements & Sample Certificates" description="Watermarked preview certificates." />
        <div className="space-y-3">
          {myDocs.map((d) => (
            <article key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div><p className="font-mono text-xs text-primary">{d.refCode}</p><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{d.title}</h2></div>
              {d.type !== "UPLOAD" && <a href={`/api/demo/pdf/${d.id}`} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-surface"><Download className="h-3.5 w-3.5" /> PDF</a>}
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
          <DemoHeader eyebrow="Ambassador Demo" title="Notifications" description="Programme updates and review notes." />
          <button type="button" onClick={() => void runAction("ambassador.markNotificationsRead")} className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold">Mark all read</button>
        </div>
        <div className="space-y-2">{myNotifs.map((n) => (<article key={n.id} className="rounded-xl border border-border bg-surface p-4 text-xs"><p className="font-semibold text-espresso">{n.title}</p><p className="text-secondary">{n.message}</p></article>))}</div>
      </>
    );
  }
  return (
    <>
      <DemoHeader eyebrow="Ambassador Demo Dashboard" title={`Welcome, ${me.name}`} description={`${me.institution ?? ""} · ${me.region ?? ""}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DemoStat label="My Activities" value={myActs.length} />
        <DemoStat label="Pending" value={myActs.filter((a) => a.status === "TODO").length} />
        <DemoStat label="Docs & Certs" value={myDocs.length} />
        <DemoStat label="Unread Alerts" value={myNotifs.filter((n) => !n.isRead).length} />
      </div>
    </>
  );
}

export function DemoPartnerInteractive({ db, section, busy, runAction }: DemoViewProps) {
  const pid = db.activeIdentities.partnerId;
  const me = db.users.find((u) => u.id === pid)!;
  const myOpps = db.internships.filter((i) => i.partnerId === pid);
  const myApps = db.applications.filter((a) => myOpps.some((o) => o.id === a.internshipId));

  const [orgName, setOrgName] = useState(me.name);
  const [orgType, setOrgType] = useState(me.orgType ?? "");
  const [website, setWebsite] = useState(me.website ?? "");
  const [oppTitle, setOppTitle] = useState("");
  const [oppDomain, setOppDomain] = useState("Internet of Things");

  if (section === "profile") {
    return (
      <>
        <DemoHeader eyebrow="Partner Demo" title="Edit Organization Profile" description="Saved inside your isolated demo session." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("partner.updateProfile", { name: orgName, orgType, website }); }} className="max-w-lg space-y-3 rounded-2xl border border-border bg-surface p-6">
          <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Organization Name" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <input value={orgType} onChange={(e) => setOrgType(e.target.value)} placeholder="Organization Type" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Save Profile</button>
        </form>
      </>
    );
  }
  if (section === "opportunities") {
    return (
      <>
        <DemoHeader eyebrow="Partner Demo" title="Submit Internship Opportunities" description="Submitted opportunities appear in Admin Demo for approval & publishing." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("partner.createOpportunity", { title: oppTitle, domain: oppDomain }).then((ok) => { if (ok) setOppTitle(""); }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <input required value={oppTitle} onChange={(e) => setOppTitle(e.target.value)} placeholder="Opportunity title" className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <input value={oppDomain} onChange={(e) => setOppDomain(e.target.value)} placeholder="Domain" className="w-44 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Submit for Approval</button>
        </form>
        <div className="space-y-2.5">{myOpps.map((o) => (<article key={o.id} className="flex justify-between rounded-2xl border border-border bg-surface p-5"><div><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{o.title}</h2><p className="text-xs text-secondary">{o.domain} · {o.openings} openings</p></div><StatusBadge status={o.status} /></article>))}</div>
      </>
    );
  }
  if (section === "candidates") {
    return (
      <>
        <DemoHeader eyebrow="Partner Demo" title="Authorized Mock Candidates" description="Synthetic applicants for this partner's tracks." />
        <div className="space-y-2.5">{myApps.map((a) => (<article key={a.id} className="flex justify-between rounded-2xl border border-border bg-surface p-4 text-xs"><div><p className="font-semibold text-espresso">{userName(db, a.studentId)}</p><p className="text-secondary">{a.coverNote}</p></div><StatusBadge status={a.status} /></article>))}</div>
      </>
    );
  }
  if (section === "collaboration") {
    return (
      <>
        <DemoHeader eyebrow="Partner Demo" title="Collaboration Status" description="Active demo collaboration tracks." />
        <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-secondary">Organization status: <strong className="text-primary">{me.status}</strong>. Use Opportunities to propose new tracks for Admin Demo approval.</div>
      </>
    );
  }
  return (
    <>
      <DemoHeader eyebrow="Partner Demo Dashboard" title={me.name} description={me.orgType ?? "Industry Partner Sandbox"} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DemoStat label="Opportunities" value={myOpps.length} />
        <DemoStat label="Mock Candidates" value={myApps.length} />
        <DemoStat label="Pending Approval" value={myOpps.filter((o) => o.status === "PENDING_APPROVAL").length} />
        <DemoStat label="Status" value={me.status} />
      </div>
    </>
  );
}

export function DemoInstructorInteractive({ db, section, busy, runAction }: DemoViewProps) {
  const iid = db.activeIdentities.instructorId;
  const me = db.users.find((u) => u.id === iid)!;
  const myCourses = db.courses;
  const [lesCourse, setLesCourse] = useState(myCourses[0]?.id ?? "");
  const [lesTitle, setLesTitle] = useState("");
  const [asgTitle, setAsgTitle] = useState("");
  const [scoreMap, setScoreMap] = useState<Record<string, string>>({});
  const [fbMap, setFbMap] = useState<Record<string, string>>({});

  if (section === "courses") {
    return (
      <>
        <DemoHeader eyebrow="Instructor Demo" title="Courses & Lesson Builder" description="Lessons added here appear immediately inside Student Demo → Courses & Quizzes." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("instructor.addLesson", { courseId: lesCourse, title: lesTitle }).then((ok) => { if (ok) setLesTitle(""); }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <select value={lesCourse} onChange={(e) => setLesCourse(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            {myCourses.map((c) => (<option key={c.id} value={c.id}>{c.code} — {c.title}</option>))}
          </select>
          <input required value={lesTitle} onChange={(e) => setLesTitle(e.target.value)} placeholder="New lesson title" className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Add Lesson</button>
        </form>
        <div className="space-y-3">{myCourses.map((c) => (<article key={c.id} className="rounded-2xl border border-border bg-surface p-5"><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{c.code} — {c.title}</h2><ul className="mt-2 space-y-1 text-xs text-secondary">{c.lessons.map((l) => (<li key={l.id}>• {l.title} ({l.type} · {l.duration})</li>))}</ul></article>))}</div>
      </>
    );
  }
  if (section === "students") {
    return (
      <>
        <DemoHeader eyebrow="Instructor Demo" title="Enrolled Students" description="Track lesson completion & quiz progress." />
        <div className="space-y-2">{db.enrollments.map((e) => (<div key={e.id} className="flex justify-between rounded-xl border border-border bg-surface px-4 py-3 text-xs"><span><strong>{userName(db, e.studentId)}</strong> · {courseTitle(db, e.courseId)}</span><span>{e.completedLessonIds.length} lessons · Quiz: {e.quizPassed ? "Passed" : "Pending"}</span></div>))}</div>
      </>
    );
  }
  if (section === "assignments") {
    return (
      <>
        <DemoHeader eyebrow="Instructor Demo" title="Create Assignments" description="Assignments appear inside Student Demo courses." />
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void runAction("instructor.createAssignment", { courseId: lesCourse, title: asgTitle }).then((ok) => { if (ok) setAsgTitle(""); }); }} className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
          <select value={lesCourse} onChange={(e) => setLesCourse(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
            {myCourses.map((c) => (<option key={c.id} value={c.id}>{c.code}</option>))}
          </select>
          <input required value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Assignment title" className="min-w-[200px] flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs" />
          <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-surface">Create</button>
        </form>
        <div className="space-y-2">{db.assignments.map((a) => (<div key={a.id} className="flex justify-between rounded-xl border border-border bg-surface px-4 py-3 text-xs"><span><strong>{a.title}</strong> · {courseTitle(db, a.courseId)}</span><span className="text-secondary">{a.submissions.length} submission(s)</span></div>))}</div>
      </>
    );
  }
  if (section === "grading") {
    const items = db.assignments.flatMap((a) => a.submissions.map((s) => ({ asg: a, sub: s })));
    return (
      <>
        <DemoHeader eyebrow="Instructor Demo" title="Grade Submissions" description="Grades & feedback immediately notify Student Demo." />
        <div className="space-y-3">
          {items.map(({ asg, sub }) => (
            <article key={sub.id} className="rounded-2xl border border-border bg-surface p-5 text-xs">
              <div className="flex justify-between gap-2"><span className="font-semibold text-espresso">{asg.title} — {userName(db, sub.studentId)}</span><StatusBadge status={sub.status} /></div>
              <p className="mt-1 text-secondary">{sub.text}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input type="number" min={0} max={100} value={scoreMap[sub.id] ?? String(sub.score ?? 88)} onChange={(e) => setScoreMap((p) => ({ ...p, [sub.id]: e.target.value }))} className="w-20 rounded-lg border border-border bg-background px-2.5 py-1" />
                <input value={fbMap[sub.id] ?? sub.feedback ?? ""} onChange={(e) => setFbMap((p) => ({ ...p, [sub.id]: e.target.value }))} placeholder="Feedback..." className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1" />
                <button type="button" disabled={busy} onClick={() => void runAction("instructor.gradeSubmission", { assignmentId: asg.id, submissionId: sub.id, score: Number(scoreMap[sub.id] || 88), feedback: fbMap[sub.id] || "Well structured!" })} className="rounded-lg bg-primary px-3 py-1 font-semibold text-surface">Save Grade</button>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <DemoHeader eyebrow="Instructor Demo Dashboard" title={`Welcome, ${me.name}`} description="Manage demo courses, lessons, assignments, and grading." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DemoStat label="Courses" value={myCourses.length} />
        <DemoStat label="Enrolments" value={db.enrollments.length} />
        <DemoStat label="Assignments" value={db.assignments.length} />
        <DemoStat label="Submissions" value={db.assignments.reduce((n, a) => n + a.submissions.length, 0)} />
      </div>
    </>
  );
}
