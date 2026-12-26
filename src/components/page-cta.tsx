"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuthModal, type AuthMode } from "@/components/auth-context";
import { FadeIn } from "@/components/motion-primitives";

type ActionSpec =
  | { label: string; href: string; authMode?: never }
  | { label: string; authMode: AuthMode; href?: never };

type PageCtaProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryAction: ActionSpec;
  secondaryAction?: ActionSpec;
};

export function PageCta({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
}: PageCtaProps) {
  const { openAuth } = useAuthModal();

  const renderPrimary = () => {
    const cls =
      "group inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-champagne px-7 py-3.5 text-[0.9rem] font-semibold text-espresso transition-colors hover:bg-cream sm:w-auto";
    if (primaryAction.authMode) {
      return (
        <button
          type="button"
          onClick={() => openAuth(primaryAction.authMode)}
          className={cls}
        >
          <span>{primaryAction.label}</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      );
    }
    return (
      <Link href={primaryAction.href} className={cls}>
        <span>{primaryAction.label}</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    );
  };

  const renderSecondary = () => {
    if (!secondaryAction) return null;
    const cls =
      "inline-flex w-full items-center justify-center rounded-lg border border-champagne/35 px-7 py-3.5 text-[0.9rem] font-medium text-cream transition-colors hover:border-champagne/70 hover:bg-cream/10 sm:w-auto";
    if (secondaryAction.authMode) {
      return (
        <button
          type="button"
          onClick={() => openAuth(secondaryAction.authMode)}
          className={cls}
        >
          {secondaryAction.label}
        </button>
      );
    }
    return (
      <Link href={secondaryAction.href} className={cls}>
        {secondaryAction.label}
      </Link>
    );
  };

  return (
    <section className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[26px] border border-primary/40 bg-espresso px-6 py-16 text-center shadow-[0_30px_70px_-32px_rgba(31,25,18,0.45)] sm:px-12 sm:py-20 lg:px-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-1/2 h-[340px] w-[580px] -translate-x-1/2 rounded-full bg-primary/45 blur-[95px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-[18px] border border-champagne/15 sm:inset-6"
            />

            <div className="relative mx-auto max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-3">
                <span className="h-px w-8 bg-champagne/50" aria-hidden="true" />
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-champagne">
                  {eyebrow}
                </span>
                <span className="h-px w-8 bg-champagne/50" aria-hidden="true" />
              </div>

              <h2 className="font-serif text-[clamp(2rem,3.8vw,3.2rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-cream">
                {title}
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-[0.98rem] leading-[1.78] text-cream/78">
                {description}
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                {renderPrimary()}
                {renderSecondary()}
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
