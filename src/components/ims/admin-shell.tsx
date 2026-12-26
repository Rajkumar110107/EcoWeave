"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CreditCard,
  FileCheck2,
  Files,
  FlaskConical,
  GraduationCap,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Lightbulb,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Microscope,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Shield },
  { label: "Students", href: "/admin/students", icon: GraduationCap },
  { label: "Mentors", href: "/admin/mentors", icon: Microscope },
  { label: "Ambassadors", href: "/admin/ambassadors", icon: Users },
  { label: "Partners", href: "/admin/partners", icon: Building2 },
  { label: "Internships", href: "/admin/internships", icon: Briefcase },
  { label: "Applications", href: "/admin/applications", icon: FileCheck2 },
  { label: "Assignments", href: "/admin/mentor-assignments", icon: UserCheck },
  { label: "Completions", href: "/admin/completions", icon: Award },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Research Hub", href: "/admin/research", icon: FlaskConical },
  { label: "Idea Bank", href: "/admin/idea-bank", icon: Lightbulb },
  { label: "Amb. Apps", href: "/admin/ambassador-applications", icon: FileCheck2 },
  { label: "Amb. Activities", href: "/admin/ambassador-activities", icon: Users },
  { label: "Amb. Reports", href: "/admin/ambassador-reports", icon: Award },
  { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  { label: "Notifications", href: "/admin/notifications", icon: Shield },
  { label: "Email Logs", href: "/admin/email-logs", icon: Mail },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare },
  { label: "Support", href: "/admin/support", icon: LifeBuoy },
  { label: "Documents", href: "/documents", icon: Files },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderLinks = (isMobile: boolean) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {ADMIN_NAV.map((item) => {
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
          collapsed ? "w-[74px]" : "w-[252px]"
        )}
      >
        <div
          className={cn(
            "flex h-[70px] items-center border-b border-border px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {collapsed ? (
            <Link href="/admin/dashboard" aria-label="Admin Console">
              <BrandLogoMark className="h-8 w-8" />
            </Link>
          ) : (
            <Link href="/admin/dashboard" aria-label="Admin Console">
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
          <aside className="relative z-10 flex h-full w-[264px] flex-col border-r border-border bg-navbar shadow-xl">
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
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Platform Control System
              </p>
              <p className="text-xs font-medium text-espresso">
                EcoWeave Technologies Admin
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-espresso">{adminName}</p>
            <p className="text-[0.68rem] text-secondary">{adminEmail}</p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-7 sm:px-7 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
