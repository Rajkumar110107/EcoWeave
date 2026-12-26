import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatEnumLabel, getStatusBadgeClasses } from "@/lib/student-helpers";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide whitespace-nowrap",
        getStatusBadgeClasses(status),
        className
      )}
    >
      {formatEnumLabel(status)}
    </span>
  );
}

export function StudentPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 font-serif text-[clamp(1.85rem,3vw,2.55rem)] font-semibold leading-tight text-espresso">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[0.92rem] leading-relaxed text-secondary">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function StudentEmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background text-primary">
        {icon}
      </div>
      <h3 className="font-serif text-[1.4rem] font-semibold text-espresso">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-secondary">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  href?: string;
}) {
  const inner = (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all hover:border-secondary/60 hover:shadow-[0_14px_34px_-24px_rgba(31,25,18,0.2)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-secondary">
          {label}
        </p>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-soft-beige/70 text-primary">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <p className="font-serif text-[2rem] font-semibold leading-none text-espresso">
          {value}
        </p>
        {hint && <p className="mt-2 text-xs text-secondary">{hint}</p>}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}
