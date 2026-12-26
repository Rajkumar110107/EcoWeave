import { Lock } from "lucide-react";
import { DemoAnalyticsChart } from "@/components/demo/demo-analytics-chart";
import { StatusBadge } from "@/components/student/student-ui";
import {
  DEMO_ADMIN_DATA,
  DEMO_AMBASSADOR_DATA,
  DEMO_INSTRUCTOR_DATA,
  DEMO_MENTOR_DATA,
  DEMO_PARTNER_DATA,
  DEMO_STUDENT_DATA,
} from "@/lib/demo-data";
import type { DemoRole } from "@/lib/demo-shared";

function ReadOnlyNote() {
  return (
    <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-navbar px-4 py-2.5 text-xs text-secondary">
      <Lock className="h-3.5 w-3.5 shrink-0 text-primary" />
      <span>
        Mutations are disabled server-side in Demo Mode. Sign in with a real account to submit, edit, upload, pay, or issue certificates.
      </span>
    </div>
  );
}

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-6">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">{eyebrow}</p>
      <h1 className="mt-1.5 font-serif text-[2.1rem] font-semibold leading-tight text-espresso">{title}</h1>
      <p className="mt-1.5 text-sm text-secondary">{description}</p>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-xs font-medium text-secondary">{label}</p>
      <p className="mt-2.5 font-serif text-3xl font-semibold text-espresso">{value}</p>
    </div>
  );
}

export function DemoRoleView({ role, section }: { role: DemoRole; section: string }) {
  if (role === "student") return <StudentDemoView section={section} />;
  if (role === "mentor") return <MentorDemoView section={section} />;
  if (role === "admin") return <AdminDemoView section={section} />;
  if (role === "ambassador") return <AmbassadorDemoView section={section} />;
  if (role === "partner") return <PartnerDemoView section={section} />;
  return <InstructorDemoView section={section} />;
}

function StudentDemoView({ section }: { section: string }) {
  const d = DEMO_STUDENT_DATA;

  if (section === "profile") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Profile & Academic Details" description="Synthetic student profile preview." />
        <div className="grid gap-4 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2">
          {[
            ["Full Name", d.profile.name],
            ["Email", d.profile.email],
            ["Student ID", d.profile.idCode],
            ["Institution", d.profile.college],
            ["Department", d.profile.department],
            ["Degree & Year", `${d.profile.degree} · ${d.profile.year}`],
            ["Skills", d.profile.skills.join(", ")],
            ["Interests", d.profile.interests.join(", ")],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border bg-background p-4">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-secondary">{k}</p>
              <p className="mt-1 text-sm font-medium text-espresso">{v}</p>
            </div>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "applications") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Internship Applications" description="Sample application statuses and dates." />
        <div className="space-y-3">
          {d.applications.map((a) => (
            <article key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.14em] text-secondary">{a.id} · {a.domain} · Applied {a.appliedOn}</p>
                <h2 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">{a.role}</h2>
              </div>
              <StatusBadge status={a.status} />
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "internship") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title={d.activeInternship.title} description={`${d.activeInternship.cohort} · Mentor: ${d.activeInternship.mentor}`} />
        <div className="rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between text-xs font-semibold text-espresso">
            <span>Overall Progress</span>
            <span>{d.activeInternship.progress}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-soft-beige">
            <div className="h-full rounded-full bg-primary" style={{ width: `${d.activeInternship.progress}%` }} />
          </div>
          <ul className="mt-5 space-y-2.5">
            {d.activeInternship.milestones.map((m) => (
              <li key={m.title} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-4 py-3 text-xs">
                <span className="font-semibold text-espresso">{m.title}</span>
                <span className="flex items-center gap-2 text-secondary">
                  {m.due}
                  <StatusBadge status={m.status} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "tasks") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Assigned Tasks" description="Sample deliverables and deadlines." />
        <div className="space-y-3">
          {d.tasks.map((t) => (
            <article key={t.title} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.14em] text-secondary">Due {t.due} · Priority: {t.priority}</p>
                <h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{t.title}</h2>
              </div>
              <StatusBadge status={t.status} />
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "courses") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Courses & Learning Progress" description="Sample LMS course progress." />
        <div className="grid gap-4 md:grid-cols-3">
          {d.courses.map((c) => (
            <article key={c.code} className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-secondary">{c.code} · {c.lessons} lessons</p>
              <h2 className="mt-2 font-serif text-[1.3rem] font-semibold text-espresso">{c.title}</h2>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-soft-beige">
                <div className="h-full rounded-full bg-primary" style={{ width: `${c.progress}%` }} />
              </div>
              <p className="mt-2 text-xs text-secondary">{c.progress}% · {c.status}</p>
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "research") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Research Projects & Ideas" description="Preview research participation and Idea Bank records." />
        <div className="space-y-3">
          {d.research.map((r) => (
            <article key={r.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.14em] text-secondary">{r.domain} · {r.role} · Mentor: {r.mentor}</p>
                <h2 className="mt-1 font-serif text-[1.3rem] font-semibold text-espresso">{r.title}</h2>
              </div>
              <StatusBadge status={r.status} />
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "notifications") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Notifications" description="Sample activity alerts." />
        <div className="space-y-3">
          {d.notifications.map((n) => (
            <article key={n.title} className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">{n.category} · {n.time}</p>
              <h2 className="mt-1 font-serif text-[1.2rem] font-semibold text-espresso">{n.title}</h2>
              <p className="mt-1 text-sm text-secondary">{n.detail}</p>
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  if (section === "certificates") {
    return (
      <>
        <SectionTitle eyebrow="Student Demo" title="Certificates (Preview Only)" description="Sample certificate entries — never verifiable or issued as real credentials." />
        <div className="space-y-3">
          {d.certificates.map((c) => (
            <article key={c.ref} className="rounded-2xl border border-border bg-surface p-6">
              <p className="font-mono text-xs font-semibold text-primary">{c.ref}</p>
              <h2 className="mt-1 font-serif text-[1.4rem] font-semibold text-espresso">{c.title}</h2>
              <p className="mt-1 text-xs text-secondary">Preview Date: {c.issuedOn} · {c.status}</p>
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }

  return (
    <>
      <SectionTitle eyebrow="Student Demo Dashboard" title={`Welcome, ${d.profile.name}`} description={`${d.profile.college} · ${d.profile.department}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Profile Completion" value={`${d.profile.profileCompletion}%`} />
        <StatCard label="Applications" value={d.applications.length} />
        <StatCard label="Enrolled Courses" value={d.courses.length} />
        <StatCard label="Active Internship" value={`${d.activeInternship.progress}%`} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">Recent Tasks</h2>
          <ul className="mt-3 space-y-2">
            {d.tasks.map((t) => (
              <li key={t.title} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs">
                <span className="text-espresso">{t.title}</span>
                <StatusBadge status={t.status} />
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">Recent Notifications</h2>
          <ul className="mt-3 space-y-2">
            {d.notifications.map((n) => (
              <li key={n.title} className="rounded-lg border border-border bg-background px-3 py-2 text-xs">
                <p className="font-semibold text-espresso">{n.title}</p>
                <p className="mt-0.5 text-secondary">{n.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ReadOnlyNote />
    </>
  );
}

function MentorDemoView({ section }: { section: string }) {
  const d = DEMO_MENTOR_DATA;
  if (section === "students") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Assigned Students" description="Sample cohort students scoped to this mentor." />
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar uppercase tracking-[0.14em] text-secondary"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Track</th><th className="px-4 py-3">Progress</th><th className="px-4 py-3">Attendance</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-border/70">{d.students.map((s) => (<tr key={s.id}><td className="px-4 py-3 font-semibold text-espresso">{s.name}</td><td className="px-4 py-3 text-secondary">{s.track}</td><td className="px-4 py-3">{s.progress}%</td><td className="px-4 py-3">{s.attendance}</td><td className="px-4 py-3"><StatusBadge status={s.status} /></td></tr>))}</tbody>
          </table>
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "projects") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Internship Projects" description="Active tracks assigned to this mentor." />
        <div className="grid gap-4 md:grid-cols-2">
          {d.projects.map((p) => (
            <article key={p.title} className="rounded-2xl border border-border bg-surface p-6">
              <StatusBadge status={p.status} />
              <h2 className="mt-3 font-serif text-[1.4rem] font-semibold text-espresso">{p.title}</h2>
              <p className="mt-1 text-xs text-secondary">{p.participants} students · {p.duration}</p>
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "submissions") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Pending Submissions" description="Sample deliverables awaiting review." />
        <div className="space-y-3">
          {d.submissions.map((s) => (
            <article key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div><p className="text-xs text-secondary">{s.student} · {s.version} · {s.submittedOn}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{s.task}</h2></div>
              <StatusBadge status={s.status} />
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "tasks") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Tasks & Milestones" description="Cohort tasks and due dates." />
        <div className="space-y-3">
          {d.tasks.map((t) => (
            <article key={t.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5">
              <div><p className="text-xs text-secondary">{t.assignee} · Due {t.due}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{t.title}</h2></div>
              <StatusBadge status={t.status} />
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "feedback") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Student Feedback History" description="Sample review notes given to students." />
        <div className="space-y-3">
          {d.feedback.map((f) => (
            <article key={f.student + f.date} className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs font-semibold text-secondary">{f.student} · {f.date}</p>
              <p className="mt-2 text-sm text-espresso">{f.note}</p>
            </article>
          ))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "evaluations") {
    return (
      <>
        <SectionTitle eyebrow="Mentor Demo" title="Evaluations" description="Sample competency scores (preview only)." />
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar uppercase tracking-[0.14em] text-secondary"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Technical</th><th className="px-4 py-3">Communication</th><th className="px-4 py-3">Reliability</th><th className="px-4 py-3">Recommended</th></tr></thead>
            <tbody className="divide-y divide-border/70">{d.evaluations.map((e) => (<tr key={e.student}><td className="px-4 py-3 font-semibold text-espresso">{e.student}</td><td className="px-4 py-3">{e.technical}/10</td><td className="px-4 py-3">{e.communication}/10</td><td className="px-4 py-3">{e.reliability}/10</td><td className="px-4 py-3">{e.recommended ? "Yes" : "In Progress"}</td></tr>))}</tbody>
          </table>
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  return (
    <>
      <SectionTitle eyebrow="Mentor Demo Dashboard" title={`Welcome, ${d.profile.name}`} description={`${d.profile.qualification} · ${d.profile.institution}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Students" value={d.students.length} />
        <StatCard label="Active Projects" value={d.projects.length} />
        <StatCard label="Pending Submissions" value={d.submissions.filter((s) => s.status === "PENDING_REVIEW").length} />
        <StatCard label="Evaluations" value={d.evaluations.length} />
      </div>
      <ReadOnlyNote />
    </>
  );
}

function AdminDemoView({ section }: { section: string }) {
  const d = DEMO_ADMIN_DATA;
  if (section === "users") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="User Management (Read-Only)" description="Synthetic directory across platform roles." />
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar uppercase tracking-[0.14em] text-secondary"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-border/70">{d.users.map((u) => (<tr key={u.email}><td className="px-4 py-3 font-semibold text-espresso">{u.name}</td><td className="px-4 py-3 text-secondary">{u.email}</td><td className="px-4 py-3 font-mono">{u.role}</td><td className="px-4 py-3"><StatusBadge status={u.status} /></td></tr>))}</tbody>
          </table>
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "internships") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Internship Listings" description="Sample published and draft internships." />
        <div className="space-y-3">{d.internships.map((i) => (<article key={i.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{i.domain} · {i.openings} openings · {i.applicants} applicants</p><h2 className="mt-1 font-serif text-[1.3rem] font-semibold text-espresso">{i.title}</h2></div><StatusBadge status={i.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "applications") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Application Records" description="Sample internship applications." />
        <div className="space-y-3">{d.applications.map((a) => (<article key={a.student + a.internship} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{a.internship} · {a.submitted}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{a.student}</h2></div><StatusBadge status={a.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "courses") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Course Management" description="Sample LMS courses and enrolment totals." />
        <div className="space-y-3">{d.courses.map((c) => (<article key={c.code} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{c.code} · {c.enrolled} enrolled · {c.price}</p><h2 className="mt-1 font-serif text-[1.3rem] font-semibold text-espresso">{c.title}</h2></div><StatusBadge status={c.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "assignments") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Mentor Assignments" description="Sample mentor workload distribution." />
        <div className="grid gap-4 md:grid-cols-2">{d.assignments.map((a) => (<article key={a.mentor} className="rounded-2xl border border-border bg-surface p-6"><h2 className="font-serif text-[1.35rem] font-semibold text-espresso">{a.mentor}</h2><p className="mt-1 text-xs text-secondary">{a.internship}</p><p className="mt-3 text-sm font-semibold text-primary">{a.students} assigned students</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "research-ambassadors") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Research & Ambassador Management" description="Sample research tracks, idea reviews, and ambassador campaigns." />
        <div className="space-y-3">{d.researchAndAmbassadors.map((r) => (<article key={r.item} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{r.type} · {r.detail}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{r.item}</h2></div><StatusBadge status={r.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "analytics") {
    return (
      <>
        <SectionTitle eyebrow="Admin Demo" title="Analytics & Reports" description="Simulated 6-month application and enrolment trends (not production data)." />
        <div className="rounded-2xl border border-border bg-surface p-6"><DemoAnalyticsChart data={d.analyticsSeries} /></div>
        <ReadOnlyNote />
      </>
    );
  }
  return (
    <>
      <SectionTitle eyebrow="Admin Demo Dashboard" title="Platform Control Preview" description="Explore synthetic statistics across EcoWeave modules with zero real admin privileges." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {d.stats.map((s) => (<StatCard key={s.label} label={s.label} value={s.value} />))}
      </div>
      <div className="mt-6 rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-serif text-[1.35rem] font-semibold text-espresso">Applications &amp; Enrolments (Preview Data)</h2>
        <DemoAnalyticsChart data={d.analyticsSeries} />
      </div>
      <ReadOnlyNote />
    </>
  );
}

function AmbassadorDemoView({ section }: { section: string }) {
  const d = DEMO_AMBASSADOR_DATA;
  if (section === "profile") {
    return (
      <>
        <SectionTitle eyebrow="Ambassador Demo" title="Ambassador Profile" description="Synthetic representative assignment preview." />
        <div className="grid gap-4 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2">
          {[["Name", d.profile.name], ["Email", d.profile.email], ["Institution", d.profile.college], ["Region", d.profile.region], ["Department", d.profile.department], ["Term", d.profile.term]].map(([k, v]) => (<div key={k} className="rounded-xl border border-border bg-background p-4"><p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">{k}</p><p className="mt-1 text-sm font-medium text-espresso">{v}</p></div>))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "activities") {
    return (
      <>
        <SectionTitle eyebrow="Ambassador Demo" title="Assigned Activities" description="Sample tasks and deliverables." />
        <div className="space-y-3">{d.activities.map((a) => (<article key={a.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">Due {a.due} · {a.deliverable}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{a.title}</h2></div><StatusBadge status={a.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "campaigns") {
    return (
      <>
        <SectionTitle eyebrow="Ambassador Demo" title="Campaigns" description="Sample campus outreach campaigns." />
        <div className="grid gap-4 md:grid-cols-2">{d.campaigns.map((c) => (<article key={c.title} className="rounded-2xl border border-border bg-surface p-6"><StatusBadge status={c.status} /><h2 className="mt-3 font-serif text-[1.35rem] font-semibold text-espresso">{c.title}</h2><p className="mt-1 text-xs text-secondary">{c.region} · Ends {c.deadline}</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "reports") {
    return (
      <>
        <SectionTitle eyebrow="Ambassador Demo" title="Outreach Reports" description="Sample submitted outreach summaries." />
        <div className="space-y-3">{d.reports.map((r) => (<article key={r.campaign} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{r.events} · {r.participants} participants · {r.submitted}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{r.campaign}</h2></div><StatusBadge status={r.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "achievements") {
    return (
      <>
        <SectionTitle eyebrow="Ambassador Demo" title="Achievements (Preview Only)" description="Sample recognitions — not real issued certificates." />
        <div className="space-y-3">{d.achievements.map((a) => (<article key={a.ref} className="rounded-2xl border border-border bg-surface p-6"><p className="font-mono text-xs font-semibold text-primary">{a.ref}</p><h2 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">{a.title}</h2><p className="mt-1 text-xs text-secondary">{a.date}</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  return (
    <>
      <SectionTitle eyebrow="Ambassador Demo Dashboard" title={`Welcome, ${d.profile.name}`} description={`${d.profile.college} · ${d.profile.region}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Activities" value={d.activities.length} />
        <StatCard label="Active Campaigns" value={d.campaigns.length} />
        <StatCard label="Submitted Reports" value={d.reports.length} />
        <StatCard label="Achievements" value={d.achievements.length} />
      </div>
      <ReadOnlyNote />
    </>
  );
}

function PartnerDemoView({ section }: { section: string }) {
  const d = DEMO_PARTNER_DATA;
  if (section === "profile") {
    return (
      <>
        <SectionTitle eyebrow="Partner Demo" title="Organization Profile" description="Synthetic industry partner profile." />
        <div className="grid gap-4 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2">
          {[["Organization", d.profile.organization], ["Contact Person", d.profile.contactPerson], ["Official Email", d.profile.email], ["Type", d.profile.type], ["Status", d.profile.status], ["Website", d.profile.website]].map(([k, v]) => (<div key={k} className="rounded-xl border border-border bg-background p-4"><p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-secondary">{k}</p><p className="mt-1 text-sm font-medium text-espresso">{v}</p></div>))}
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "opportunities") {
    return (
      <>
        <SectionTitle eyebrow="Partner Demo" title="Internship Opportunities" description="Sample partner-sponsored tracks." />
        <div className="grid gap-4 md:grid-cols-2">{d.opportunities.map((o) => (<article key={o.title} className="rounded-2xl border border-border bg-surface p-6"><StatusBadge status={o.status} /><h2 className="mt-3 font-serif text-[1.35rem] font-semibold text-espresso">{o.title}</h2><p className="mt-1 text-xs text-secondary">{o.domain} · {o.openings} openings · {o.applicants} applicants</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "candidates") {
    return (
      <>
        <SectionTitle eyebrow="Partner Demo" title="Candidate Applications" description="Synthetic candidate overview." />
        <div className="space-y-3">{d.candidates.map((c) => (<article key={c.name} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{c.opportunity} · {c.year} · {c.skills}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{c.name}</h2></div><StatusBadge status={c.status} /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "collaboration") {
    return (
      <>
        <SectionTitle eyebrow="Partner Demo" title="Collaboration Information" description="Sample partnership initiatives." />
        <div className="space-y-3">{d.collaboration.map((c) => (<article key={c.topic} className="rounded-2xl border border-border bg-surface p-5"><h2 className="font-serif text-[1.25rem] font-semibold text-espresso">{c.topic}</h2><p className="mt-1 text-xs text-secondary">{c.schedule} · {c.owner}</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  return (
    <>
      <SectionTitle eyebrow="Partner Demo Dashboard" title={d.profile.organization} description={`${d.profile.type} · ${d.profile.status}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Opportunities" value={d.opportunities.length} />
        <StatCard label="Candidate Previews" value={d.candidates.length} />
        <StatCard label="Active Tracks" value={d.collaboration.length} />
        <StatCard label="Account Mode" value="Demo" />
      </div>
      <ReadOnlyNote />
    </>
  );
}

function InstructorDemoView({ section }: { section: string }) {
  const d = DEMO_INSTRUCTOR_DATA;
  if (section === "courses") {
    return (
      <>
        <SectionTitle eyebrow="Instructor Demo" title="Assigned Courses" description="Sample LMS courses taught by this instructor." />
        <div className="grid gap-4 md:grid-cols-2">{d.courses.map((c) => (<article key={c.code} className="rounded-2xl border border-border bg-surface p-6"><StatusBadge status={c.status} /><p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-secondary">{c.code}</p><h2 className="mt-1 font-serif text-[1.35rem] font-semibold text-espresso">{c.title}</h2><p className="mt-1 text-xs text-secondary">{c.students} enrolled · {c.lessons} lessons</p></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "students") {
    return (
      <>
        <SectionTitle eyebrow="Instructor Demo" title="Enrolled Students" description="Sample learners enrolled in assigned courses." />
        <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
          <table className="min-w-full divide-y divide-border text-left text-xs">
            <thead className="bg-navbar uppercase tracking-[0.14em] text-secondary"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Progress</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-border/70">{d.students.map((s) => (<tr key={s.name + s.course}><td className="px-4 py-3 font-semibold text-espresso">{s.name}</td><td className="px-4 py-3 font-mono">{s.course}</td><td className="px-4 py-3">{s.progress}</td><td className="px-4 py-3"><StatusBadge status={s.status} /></td></tr>))}</tbody>
          </table>
        </div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "lessons") {
    return (
      <>
        <SectionTitle eyebrow="Instructor Demo" title="Course Lessons" description="Sample curriculum entries." />
        <div className="space-y-3">{d.lessons.map((l) => (<article key={l.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{l.course} · {l.type} · {l.duration}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{l.title}</h2></div></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "assignments") {
    return (
      <>
        <SectionTitle eyebrow="Instructor Demo" title="Assignments" description="Sample course assignments and due dates." />
        <div className="space-y-3">{d.assignments.map((a) => (<article key={a.title} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{a.course} · Due {a.due}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{a.title}</h2></div><span className="text-xs font-semibold text-primary">{a.submissions} submissions</span></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  if (section === "grading") {
    return (
      <>
        <SectionTitle eyebrow="Instructor Demo" title="Pending Grading" description="Sample subjective submissions waiting for review." />
        <div className="space-y-3">{d.pendingGrading.map((g) => (<article key={g.student + g.assignment} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-5"><div><p className="text-xs text-secondary">{g.student} · {g.type} · {g.submitted}</p><h2 className="mt-1 font-serif text-[1.25rem] font-semibold text-espresso">{g.assignment}</h2></div><StatusBadge status="PENDING" /></article>))}</div>
        <ReadOnlyNote />
      </>
    );
  }
  return (
    <>
      <SectionTitle eyebrow="Instructor Demo Dashboard" title={`Welcome, ${d.profile.name}`} description={d.profile.specialization} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Courses" value={d.courses.length} />
        <StatCard label="Enrolled Preview" value={d.students.length} />
        <StatCard label="Assignments" value={d.assignments.length} />
        <StatCard label="Pending Grading" value={d.pendingGrading.length} />
      </div>
      <ReadOnlyNote />
    </>
  );
}
