"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type OverviewPoint = {
  label: string;
  count: number;
};

type CourseProgressPoint = {
  name: string;
  percent: number;
};

export function StudentActivityChart({
  overviewData,
  courseProgress,
}: {
  overviewData: OverviewPoint[];
  courseProgress: CourseProgressPoint[];
}) {
  const hasAnyCount = overviewData.some((item) => item.count > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-7">
        <div className="mb-4">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
            Portfolio Overview
          </p>
          <h2 className="mt-1 font-serif text-[1.45rem] font-semibold text-espresso">
            Your EcoWeave activity snapshot
          </h2>
        </div>

        {hasAnyCount ? (
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={overviewData}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#7C5E44", fontSize: 11 }}
                  axisLine={{ stroke: "#E6DED2" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#7C5E44", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F7ECDB" }}
                  contentStyle={{
                    backgroundColor: "#FEFCFB",
                    borderColor: "#E6DED2",
                    borderRadius: "10px",
                    color: "#1F1912",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#5E442F" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 text-center">
            <p className="text-sm font-medium text-espresso">
              No programme records yet
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-secondary">
              As you apply for internships, enroll in courses, or join research
              projects, your live totals will appear here automatically.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
        <div className="mb-4">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
            Course Progress
          </p>
          <h2 className="mt-1 font-serif text-[1.45rem] font-semibold text-espresso">
            Lesson completion
          </h2>
        </div>

        {courseProgress.length > 0 ? (
          <div className="space-y-4 pt-2">
            {courseProgress.map((course) => (
              <div key={course.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-espresso">
                    {course.name}
                  </span>
                  <span className="shrink-0 font-semibold text-primary">
                    {course.percent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-soft-beige">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${course.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background px-6 text-center">
            <p className="text-sm font-medium text-espresso">
              No courses enrolled yet
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-secondary">
              Enroll in an online course to monitor lesson-by-lesson completion.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
