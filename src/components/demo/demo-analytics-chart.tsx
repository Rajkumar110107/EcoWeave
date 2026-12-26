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

export function DemoAnalyticsChart({
  data,
}: {
  data: Array<{ month: string; applications: number; enrolments: number }>;
}) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E6DED2" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#7C5E44" }} />
          <YAxis tick={{ fontSize: 12, fill: "#7C5E44" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FEFCFB",
              borderColor: "#E6DED2",
              borderRadius: "10px",
              color: "#1F1912",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="applications" name="Applications" fill="#7C5E44" radius={[6, 6, 0, 0]} />
          <Bar dataKey="enrolments" name="Course Enrolments" fill="#5E442F" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
