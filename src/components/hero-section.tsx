"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HERO_PILLARS } from "@/lib/site-data";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle architectural academic grid with soft fade mask */}
      <div
        aria-hidden="true"
        className="academic-grid-bg pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_78%_72%_at_52%_42%,#000_45%,transparent_100%)]"
      />
      {/* Warm champagne ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-8%] h-[520px] w-[520px] rounded-full bg-champagne/45 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[-6%] h-[360px] w-[360px] rounded-full bg-soft-beige/80 blur-[80px]"
      />

      <div className="relative mx-auto max-w-[1360px] px-5 pt-16 pb-20 sm:px-8 sm:pt-20 sm:pb-24 lg:px-10 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Editorial copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="mb-7 inline-flex items-center gap-3 rounded-full border border-border bg-surface/85 px-4 py-1.5 backdrop-blur-xs"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Academic &amp; Technology Organization
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
              className="font-serif text-[clamp(2.55rem,5.2vw,4.55rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-espresso"
            >
              Empowering Innovation.{" "}
              <span className="italic font-medium text-primary">
                Connecting Knowledge.
              </span>{" "}
              Building Futures.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.18, ease: EASE }}
              className="mt-7 max-w-[58ch] text-[1.03rem] leading-[1.78] text-secondary sm:text-[1.08rem]"
            >
              EcoWeave Technologies brings together students, mentors, and
              emerging technologists through applied internships, structured
              online learning, interdisciplinary research, and campus leadership
              programmes designed for lasting academic and professional growth.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.28, ease: EASE }}
              className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
            >
              <a
                href="#programmes"
                className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-[0.9rem] font-medium text-surface shadow-[0_10px_28px_-14px_rgba(94,68,47,0.6)] transition-all hover:bg-espresso"
              >
                <span>Explore Opportunities</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="#about"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/25 bg-surface px-6 py-3.5 text-[0.9rem] font-medium text-espresso transition-colors hover:border-primary hover:bg-soft-beige"
              >
                Discover EcoWeave
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
              className="mt-11 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-border/80 pt-6 text-[0.76rem] font-medium uppercase tracking-[0.14em] text-secondary"
            >
              <span>Applied Internships</span>
              <span className="h-1 w-1 rounded-full bg-primary/40" aria-hidden="true" />
              <span>Online Learning</span>
              <span className="h-1 w-1 rounded-full bg-primary/40" aria-hidden="true" />
              <span>Research &amp; Innovation</span>
              <span className="h-1 w-1 rounded-full bg-primary/40" aria-hidden="true" />
              <span>Student Leadership</span>
            </motion.div>
          </div>

          {/* Architectural academic visual composition */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: EASE }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[460px] lg:ml-auto lg:mr-0">
              {/* Outer subtle offset architectural frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[26px] border border-border/80 bg-soft-beige/35 sm:-inset-4"
              />

              <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-28px_rgba(31,25,18,0.22)]">
                {/* Woven-meridian artwork header */}
                <div className="relative border-b border-border bg-navbar px-6 pt-6 pb-4">
                  <div className="flex items-center justify-between text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-secondary">
                    <span>EcoWeave Collective</span>
                    <span>Framework</span>
                  </div>

                  <div className="relative mx-auto mt-3 flex h-[220px] items-center justify-center sm:h-[246px]">
                    <svg
                      viewBox="0 0 360 240"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      {/* Delicate orbital meridians */}
                      <circle
                        cx="180"
                        cy="120"
                        r="96"
                        stroke="#E6DED2"
                        strokeWidth="1"
                      />
                      <circle
                        cx="180"
                        cy="120"
                        r="72"
                        stroke="#7C5E44"
                        strokeWidth="0.9"
                        strokeOpacity="0.32"
                        strokeDasharray="3 5"
                      />
                      <ellipse
                        cx="180"
                        cy="120"
                        rx="126"
                        ry="52"
                        stroke="#5E442F"
                        strokeWidth="0.9"
                        strokeOpacity="0.22"
                        transform="rotate(-18 180 120)"
                      />
                      <ellipse
                        cx="180"
                        cy="120"
                        rx="126"
                        ry="52"
                        stroke="#7C5E44"
                        strokeWidth="0.9"
                        strokeOpacity="0.22"
                        transform="rotate(18 180 120)"
                      />

                      {/* Crosshair axes */}
                      <line
                        x1="36"
                        y1="120"
                        x2="324"
                        y2="120"
                        stroke="#E6DED2"
                        strokeWidth="1"
                      />
                      <line
                        x1="180"
                        y1="14"
                        x2="180"
                        y2="226"
                        stroke="#E6DED2"
                        strokeWidth="1"
                      />

                      {/* Woven central emblem */}
                      <circle
                        cx="180"
                        cy="120"
                        r="42"
                        fill="#FDF6ED"
                        stroke="#5E442F"
                        strokeWidth="1.25"
                        strokeOpacity="0.55"
                      />
                      <path
                        d="M156 138C156 116 171 99 195 95C191 119 176 135 156 138Z"
                        stroke="#5E442F"
                        strokeWidth="1.5"
                        fill="#F3E2C1"
                        fillOpacity="0.55"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M204 138C204 116 189 99 165 95C169 119 184 135 204 138Z"
                        stroke="#7C5E44"
                        strokeWidth="1.4"
                        fill="#FEFCFB"
                        fillOpacity="0.45"
                        strokeLinejoin="round"
                      />
                      <circle cx="180" cy="118" r="3.5" fill="#5E442F" />

                      {/* Orbital anchor nodes */}
                      <circle cx="84" cy="120" r="3.5" fill="#FEFCFB" stroke="#5E442F" strokeWidth="1.4" />
                      <circle cx="276" cy="120" r="3.5" fill="#FEFCFB" stroke="#5E442F" strokeWidth="1.4" />
                      <circle cx="180" cy="24" r="3" fill="#F3E2C1" stroke="#5E442F" strokeWidth="1.2" />
                      <circle cx="180" cy="216" r="3" fill="#F3E2C1" stroke="#5E442F" strokeWidth="1.2" />
                      <circle cx="122" cy="70" r="2.5" fill="#7C5E44" />
                      <circle cx="238" cy="170" r="2.5" fill="#7C5E44" />
                    </svg>
                  </div>

                  <p className="text-center font-serif text-[0.98rem] italic text-primary">
                    Where foundational scholarship meets modern technology
                  </p>
                </div>

                {/* Clickable pillar index */}
                <div className="divide-y divide-border/80 bg-surface">
                  {HERO_PILLARS.map((pillar) => (
                    <a
                      key={pillar.index}
                      href={pillar.href}
                      className="group flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-soft-beige/55"
                    >
                      <div className="flex items-center gap-4">
                        <span className="font-serif text-base font-semibold text-primary/70">
                          {pillar.index}
                        </span>
                        <div>
                          <p className="text-[0.88rem] font-semibold text-espresso">
                            {pillar.title}
                          </p>
                          <p className="text-[0.74rem] text-secondary">
                            {pillar.detail}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-secondary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
