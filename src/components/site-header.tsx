"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BrandWordmark } from "@/components/brand-mark";
import { useAuthModal } from "@/components/auth-context";
import { NAV_ITEMS } from "@/lib/site-data";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { openAuth } = useAuthModal();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-300",
        scrolled
          ? "border-border bg-navbar/95 shadow-[0_6px_24px_-18px_rgba(31,25,18,0.22)] backdrop-blur-md"
          : "border-border/75 bg-navbar/90 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          aria-label="EcoWeave Technologies Home"
        >
          <BrandWordmark />
        </Link>

        {/* Full desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 xl:flex 2xl:gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap py-1 text-[0.8125rem] font-medium tracking-[0.015em] transition-colors",
                  isActive
                    ? "text-espresso"
                    : "text-secondary hover:text-espresso"
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-primary transition-transform duration-300",
                    isActive ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Actions + mobile menu button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-2.5 sm:flex">
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-[0.8125rem] font-medium text-espresso transition-colors hover:border-primary/60 hover:bg-soft-beige"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuth("register")}
              className="rounded-lg bg-primary px-4 py-2 text-[0.8125rem] font-medium text-surface transition-colors hover:bg-espresso"
            >
              Register
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-espresso transition-colors hover:bg-soft-beige xl:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive tablet & mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-navbar xl:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-[1360px] flex-col px-5 py-5 sm:px-8"
            >
              <div className="divide-y divide-border/70">
                {NAV_ITEMS.map((item) => {
                  const isActive = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between py-3.5 text-[0.95rem] font-medium transition-colors",
                        isActive
                          ? "text-primary"
                          : "text-espresso hover:text-primary"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("login");
                  }}
                  className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-espresso transition-colors hover:bg-soft-beige"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("register");
                  }}
                  className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-espresso"
                >
                  Register
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
