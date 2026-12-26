"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  Files,
  FlaskConical,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const MENTOR_NAV = [
  { label: "Dashboard", href: "/mentor/dashboard", icon: LayoutDashboard },
  { label: "My Profile", href: "/mentor/profile", icon: User },
  { label: "Assigned Students", href: "/mentor/students", icon: Users },
  { label: "Internships", href: "/mentor/internships", icon: Briefcase },
  { label: "Research", href: "/mentor/research", icon: FlaskConical },
  { label: "My Courses", href: "/instructor/dashboard", icon: BookOpen },
  { label: "Tasks & Milestones", href: "/mentor/tasks", icon: ListChecks },
  { label: "Submissions", href: "/mentor/submissions", icon: FileCheck2 },
  { label: "Attendance", href: "/mentor/attendance", icon: CalendarCheck },
  { label: "Evaluations", href: "/mentor/evaluations", icon: ClipboardCheck },
  { label: "Messages", href: "/mentor/messages", icon: MessageSquare },
  { label: "Inbox", href: "/messages", icon: MessageSquare },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Documents", href: "/documents", icon: Files },
  { label: "Announcements", href: "/mentor/announcements", icon: Megaphone },
  { label: "Completion", href: "/mentor/completion", icon: Award },
];

export function MentorShell({
  mentorName,
  mentorEmail,
  children,
}: {
  mentorName: string;
  mentorEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderLinks = (isMobile: boolean) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {MENTOR_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => isMobile && setMobileOpen(false)}
            title={collapsed && !isMobile ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-[0.83rem] font-medium transition-colors",
              collapsed && !isMobile && "justify-center px-2",
              active
                ? "bg-primary text-surface"
                : "text-espresso/85 hover:bg-soft-beige hover:text-espresso"
            )}
          >
            <Icon className="h-[17px] w-[17px] shrink-0" />
            {(!collapsed || isMobile) && <span>{item.label}</span>}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-border pt-4">
        <Link
          href="/"
          title={collapsed && !isMobile ? "Public Site" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-secondary hover:bg-soft-beige hover:text-espresso",
            collapsed && !isMobile && "justify-center px-2"
          )}
        >
          <Home className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Site</span>}
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          title={collapsed && !isMobile ? "Sign Out" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-[#7D2E22] hover:bg-[#FDF1EE]",
            collapsed && !isMobile && "justify-center px-2"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-navbar transition-[width] duration-250 lg:flex",
          collapsed ? "w-[74px]" : "w-[258px]"
        )}
      >
        <div
          className={cn(
            "flex h-[70px] items-center border-b border-border px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {collapsed ? (
            <Link href="/mentor/dashboard" aria-label="Mentor Portal">
              <BrandLogoMark className="h-8 w-8" />
            </Link>
          ) : (
            <Link href="/mentor/dashboard" aria-label="Mentor Portal">
              <BrandWordmark showSubtitle={false} />
            </Link>
          )}
        </div>
        {renderLinks(false)}
        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface py-2 text-xs font-medium text-secondary hover:bg-soft-beige hover:text-espresso"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-espresso/45" />
          <aside className="relative z-10 flex h-full w-[270px] flex-col border-r border-border bg-navbar shadow-xl">
            <div className="flex h-[68px] items-center justify-between border-b border-border px-4">
              <BrandWordmark showSubtitle={false} />
              <button type="button" onClick={() => setMobileOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface">
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderLinks(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-border bg-navbar/95 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface lg:hidden">
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Mentor Portal
              </p>
              <p className="text-xs font-medium text-espresso">EcoWeave Technologies</p>
            </div>
          </div>
          <Link href="/mentor/profile" className="text-right hover:opacity-80">
            <p className="text-xs font-semibold text-espresso">{mentorName}</p>
            <p className="text-[0.68rem] text-secondary">{mentorEmail}</p>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-7 sm:px-7 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
