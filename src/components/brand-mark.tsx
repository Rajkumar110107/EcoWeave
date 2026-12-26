import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  variant?: "default" | "light";
  showSubtitle?: boolean;
};

export function BrandLogoMark({
  className,
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "light";
}) {
  const strokePrimary = variant === "light" ? "#FDF6ED" : "#5E442F";
  const strokeAccent = variant === "light" ? "#F3E2C1" : "#7C5E44";
  const fillDot = variant === "light" ? "#F3E2C1" : "#5E442F";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        stroke={strokeAccent}
        strokeWidth="1.15"
        strokeOpacity="0.45"
      />
      {/* Interwoven leaf-meridian geometry representing Eco + Weave */}
      <path
        d="M11 26.5C11 18.8 16.4 13 24.5 11.5C23 19.6 17.6 25.4 11 26.5Z"
        stroke={strokePrimary}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M29 26.5C29 18.8 23.6 13 15.5 11.5C17 19.6 22.4 25.4 29 26.5Z"
        stroke={strokeAccent}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 29.5H28.5"
        stroke={strokePrimary}
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="20" cy="19.5" r="2" fill={fillDot} />
    </svg>
  );
}

export function BrandWordmark({
  className,
  variant = "default",
  showSubtitle = true,
}: BrandMarkProps) {
  const titleColor = variant === "light" ? "text-cream" : "text-espresso";
  const subColor =
    variant === "light" ? "text-champagne/80" : "text-secondary";

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandLogoMark variant={variant} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif text-[1.22rem] font-semibold tracking-[0.14em] uppercase",
            titleColor
          )}
        >
          EcoWeave
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-1 text-[0.58rem] font-medium tracking-[0.26em] uppercase",
              subColor
            )}
          >
            Technologies
          </span>
        )}
      </span>
    </span>
  );
}
