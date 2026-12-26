"use client";

import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";
import { useAuthModal } from "@/components/auth-context";

const SOCIAL_PLACEHOLDERS = [
  {
    name: "LinkedIn",
    href: "/contact",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "X",
    href: "/contact",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4l16 16" />
        <path d="M20 4L4 20" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    href: "/contact",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "/contact",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export function SiteFooter() {
  const { openAuth } = useAuthModal();

  return (
    <footer
      id="contact"
      className="scroll-mt-20 border-t border-border bg-navbar text-espresso"
    >
      <div className="mx-auto max-w-[1360px] px-5 pt-16 pb-10 sm:px-8 lg:px-10 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand & About column */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="EcoWeave Technologies Home">
              <BrandWordmark />
            </Link>
            <p className="mt-5 max-w-sm text-[0.92rem] leading-[1.72] text-secondary">
              EcoWeave Technologies is an academic and technology-focused
              organization connecting learners, mentors, and student innovators
              through structured programmes, applied internships, and
              interdisciplinary research.
            </p>

            <div className="mt-6">
              <p className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Connect With Us
              </p>
              <div className="flex items-center gap-2.5">
                {SOCIAL_PLACEHOLDERS.map((social) => (
                  <Link
                    key={social.name}
                    href={social.href}
                    aria-label={`${social.name} (official handle coming soon)`}
                    title={`${social.name} — Coming soon`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-secondary transition-colors hover:border-primary hover:bg-soft-beige hover:text-espresso"
                  >
                    {social.icon}
                  </Link>
                ))}
              </div>
              <p className="mt-2 text-[0.72rem] text-secondary/75">
                Official social channels coming soon.
              </p>
            </div>
          </div>

          {/* Programmes */}
          <div className="lg:col-span-3">
            <h3 className="text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-primary">
              Programmes
            </h3>
            <ul className="mt-5 space-y-3 text-[0.9rem]">
              <li>
                <Link
                  href="/internships"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Internship Programmes
                </Link>
              </li>
              <li>
                <Link
                  href="/courses"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Online Learning
                </Link>
              </li>
              <li>
                <Link
                  href="/research"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Research &amp; Innovation
                </Link>
              </li>
              <li>
                <Link
                  href="/ambassador"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Student Ambassador Programme
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-primary">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-[0.9rem]">
              <li>
                <Link
                  href="/"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#why-ecoweave"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Why EcoWeave
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Contact
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Member Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openAuth("register")}
                  className="text-secondary transition-colors hover:text-espresso"
                >
                  Register Interest
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-primary">
              Contact
            </h3>
            <div className="mt-5 space-y-4 text-[0.9rem] text-secondary">
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-espresso/80">
                    General Inquiries
                  </p>
                  <a
                    href="mailto:hello@ecoweavetechnologies.org"
                    className="mt-0.5 block break-all text-secondary transition-colors hover:text-primary"
                  >
                    hello@ecoweavetechnologies.org
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-espresso/80">
                    Network Format
                  </p>
                  <p className="mt-0.5 leading-relaxed text-secondary">
                    Remote-first academic &amp; technology collective.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs leading-relaxed text-secondary">
                  Interested in campus collaboration or academic partnerships?{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Send us a message
                  </Link>{" "}
                  to start a conversation.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border pt-7 text-xs text-secondary sm:flex-row sm:items-center">
          <p>&copy; 2026 EcoWeave Technologies. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Academic Integrity</span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <span>Responsible Innovation</span>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <span>Contact details are initial placeholders</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
