"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ROLE_COLORS = ["#5E442F", "#7C5E44", "#B8976F", "#E6DED2", "#1F1912"];

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-[210px] items-center justify-center rounded-xl border border-dashed border-border bg-background px-4 text-center text-xs text-secondary">
      {text}
    </div>
  );
}

type LabelCount = { label: string; count: number };
type MonthCount = { month: string; count: number };

export function AdminAnalyticsCharts({
  registrationsByMonth,
  applicationsByStatus,
  courseStats,
  usersByRole,
  completionStats,
}: {
  registrationsByMonth: MonthCount[];
  applicationsByStatus: LabelCount[];
  courseStats: LabelCount[];
  usersByRole: LabelCount[];
  completionStats: LabelCount[];
}) {
  const tooltipStyle = {
    backgroundColor: "#FEFCFB",
    borderColor: "#E6DED2",
    borderRadius: "10px",
    color: "#1F1912",
    fontSize: "12px",
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 1. Student registrations over time */}
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-7">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
          Student Registrations Over Time
        </h2>
        <p className="mb-4 text-xs text-secondary">Monthly registered student accounts</p>
        {registrationsByMonth.some((r) => r.count > 0) ? (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationsByMonth} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={{ stroke: "#E6DED2" }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="count" stroke="#5E442F" strokeWidth={2} fill="#F3E2C1" fillOpacity={0.7} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart text="No student registration records yet." />
        )}
      </section>

      {/* 2. User distribution by role */}
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <h2 className="font-serif text-[1.4rem] font-semibold text-espresso">
          User Distribution by Role
        </h2>
        <p className="mb-4 text-xs text-secondary">Across all registered platform roles</p>
        {usersByRole.some((r) => r.count > 0) ? (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={usersByRole} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={2}>
                  {usersByRole.map((entry, idx) => (
                    <Cell key={entry.label} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart text="No users registered yet." />
        )}
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[0.7rem] text-secondary">
          {usersByRole.map((r, idx) => (
            <span key={r.label} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: ROLE_COLORS[idx % ROLE_COLORS.length] }} />
              {r.label}: {r.count}
            </span>
          ))}
        </div>
      </section>

      {/* 3. Internship applications & selection outcomes */}
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-4">
        <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
          Application Outcomes
        </h2>
        <p className="mb-4 text-xs text-secondary">By review status</p>
        {applicationsByStatus.some((a) => a.count > 0) ? (
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationsByStatus} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#7C5E44", fontSize: 10 }} axisLine={{ stroke: "#E6DED2" }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#5E442F" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart text="No internship applications recorded yet." />
        )}
      </section>

      {/* 4. Course enrolments & completion */}
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-4">
        <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
          Course Enrolments
        </h2>
        <p className="mb-4 text-xs text-secondary">Enrolled vs completed</p>
        {courseStats.some((c) => c.count > 0) ? (
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseStats} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={{ stroke: "#E6DED2" }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#7C5E44" radius={[5, 5, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart text="No course enrolments recorded yet." />
        )}
      </section>

      {/* 5. Internship participation & completion */}
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-4">
        <h2 className="font-serif text-[1.35rem] font-semibold text-espresso">
          Internship Completion
        </h2>
        <p className="mb-4 text-xs text-secondary">Active vs pending vs approved</p>
        {completionStats.some((c) => c.count > 0) ? (
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionStats} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#7C5E44", fontSize: 10 }} axisLine={{ stroke: "#E6DED2" }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: "#7C5E44", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#B8976F" radius={[5, 5, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart text="No internship completion records yet." />
        )}
      </section>
    </div>
  );
}
