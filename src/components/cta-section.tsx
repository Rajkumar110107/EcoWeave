"use client";

import { ArrowRight } from "lucide-react";
import { useAuthModal } from "@/components/auth-context";
import { FadeIn } from "@/components/motion-primitives";

export function CtaSection() {
  const { openAuth } = useAuthModal();

  return (
    <section id="join" className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[26px] border border-primary/40 bg-espresso px-6 py-16 text-center shadow-[0_30px_70px_-32px_rgba(31,25,18,0.45)] sm:px-12 sm:py-20 lg:px-20 lg:py-24">
            {/* Warm subtle espresso/chocolate glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 h-[380px] w-[620px] -translate-x-1/2 rounded-full bg-primary/45 blur-[95px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-[18px] border border-champagne/15 sm:inset-6"
            />

            <div className="relative mx-auto max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-3">
                <span
                  className="h-px w-8 bg-champagne/50"
                  aria-hidden="true"
                />
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-champagne">
                  Begin Your Journey
                </span>
                <span
                  className="h-px w-8 bg-champagne/50"
                  aria-hidden="true"
                />
              </div>

              <h2 className="font-serif text-[clamp(2.15rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.015em] text-cream">
                Shape your learning path with EcoWeave Technologies
              </h2>

              <p className="mx-auto mt-6 max-w-xl text-[0.99rem] leading-[1.78] text-cream/78">
                Whether you are seeking your first applied internship, exploring
                interdisciplinary research, deepening core technical skills, or
                stepping into campus leadership, there is a place to begin.
              </p>

              <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="group inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-champagne px-7 py-3.5 text-[0.9rem] font-semibold text-espresso transition-colors hover:bg-cream sm:w-auto"
                >
                  <span>Join EcoWeave</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <a
                  href="#programmes"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-champagne/35 px-7 py-3.5 text-[0.9rem] font-medium text-cream transition-colors hover:border-champagne/70 hover:bg-cream/10 sm:w-auto"
                >
                  Review Programmes
                </a>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
