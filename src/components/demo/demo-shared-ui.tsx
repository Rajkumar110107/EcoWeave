"use client";

import type { DemoDatabase } from "@/lib/demo-seed";

export type DemoActionRunner = (
  action: string,
  payload?: Record<string, unknown>
) => Promise<boolean>;

export type DemoViewProps = {
  db: DemoDatabase;
  section: string;
  busy: boolean;
  runAction: DemoActionRunner;
  onRefreshDb: (next: DemoDatabase, msg: string) => void;
};

export function DemoHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
        {eyebrow}
      </p>
      <h1 className="mt-1.5 font-serif text-[2.05rem] font-semibold leading-tight text-espresso">
        {title}
      </h1>
      <p className="mt-1 text-sm text-secondary">{description}</p>
    </div>
  );
}

export function DemoStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-xs font-medium text-secondary">{label}</p>
      <p className="mt-2 font-serif text-3xl font-semibold text-espresso">{value}</p>
    </div>
  );
}

export const userName = (db: DemoDatabase, id?: string) =>
  db.users.find((u) => u.id === id)?.name ?? "Unknown (Demo)";
export const internshipTitle = (db: DemoDatabase, id: string) =>
  db.internships.find((i) => i.id === id)?.title ?? "Internship";
export const courseTitle = (db: DemoDatabase, id: string) =>
  db.courses.find((c) => c.id === id)?.title ?? "Course";
export const formatInr = (cents: number) =>
  cents <= 0 ? "Free" : `₹${(cents / 100).toLocaleString("en-IN")}`;
