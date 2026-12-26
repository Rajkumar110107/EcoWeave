"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type PageHeroProps = {
  breadcrumbLabel: string;
  eyebrow: string;
  title: ReactNode;
  description: string;
  actions?: ReactNode;
  aside?: ReactNode;
};

export function PageHero({
  breadcrumbLabel,
  eyebrow,
  title,
  description,
  actions,
  aside,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <div
        aria-hidden="true"
        className="academic-grid-bg pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_75%_80%_at_50%_40%,#000_40%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] h-[420px] w-[420px] rounded-full bg-champagne/40 blur-[90px]"
      />

      <div className="relative mx-auto max-w-[1360px] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:px-10 lg:pt-20 lg:pb-24">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 inline-flex items-center gap-2 text-[0.75rem] font-medium text-secondary"
        >
          <Link href="/" className="transition-colors hover:text-espresso">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-secondary/60" />
          <span className="text-espresso">{breadcrumbLabel}</span>
        </nav>

        <div
          className={
            aside
              ? "grid items-end gap-12 lg:grid-cols-12 lg:gap-12"
              : "max-w-3xl"
          }
        >
          <div className={aside ? "lg:col-span-7" : undefined}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-5 inline-flex items-center gap-3"
            >
              <span className="h-px w-8 bg-primary/55" aria-hidden="true" />
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                {eyebrow}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
              className="font-serif text-[clamp(2.35rem,4.6vw,3.95rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-espresso"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.14, ease: EASE }}
              className="mt-6 max-w-[62ch] text-[1.02rem] leading-[1.78] text-secondary sm:text-[1.06rem]"
            >
              {description}
            </motion.p>

            {actions && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.22, ease: EASE }}
                className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
              >
                {actions}
              </motion.div>
            )}
          </div>

          {aside && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
              className="lg:col-span-5"
            >
              {aside}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
