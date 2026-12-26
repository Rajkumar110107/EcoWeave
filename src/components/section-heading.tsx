import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "max-w-2xl",
        isCenter && "mx-auto text-center",
        className
      )}
    >
      <div
        className={cn(
          "mb-4 inline-flex items-center gap-3",
          isCenter && "justify-center"
        )}
      >
        <span
          className={cn(
            "h-px w-8",
            isDark ? "bg-champagne/60" : "bg-primary/50"
          )}
          aria-hidden="true"
        />
        <span
          className={cn(
            "text-[0.72rem] font-semibold uppercase tracking-[0.22em]",
            isDark ? "text-champagne" : "text-secondary"
          )}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        className={cn(
          "font-serif text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.015em]",
          isDark ? "text-cream" : "text-espresso"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "mt-5 text-[1rem] leading-[1.72]",
            isDark ? "text-cream/78" : "text-secondary"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
