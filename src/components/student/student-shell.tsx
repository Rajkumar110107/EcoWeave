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
  Compass,
  CreditCard,
  FileCheck2,
  Files,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  LifeBuoy,
  Lightbulb,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandLogoMark, BrandWordmark } from "@/components/brand-mark";
import { STUDENT_NAV_ITEMS, type StudentNavItem } from "@/lib/student-helpers";
import { cn } from "@/lib/utils";

function NavIcon({ name }: { name: StudentNavItem["icon"] }) {
  const cls = "h-[17px] w-[17px] shrink-0";
  switch (name) {
    case "layout":
      return <LayoutDashboard className={cls} />;
    case "user":
      return <User className={cls} />;
    case "compass":
      return <Compass className={cls} />;
    case "file-check":
      return <FileCheck2 className={cls} />;
    case "briefcase":
      return <Briefcase className={cls} />;
    case "folder":
      return <FolderKanban className={cls} />;
    case "book":
      return <BookOpen className={cls} />;
    case "graduation":
      return <GraduationCap className={cls} />;
    case "flask":
      return <FlaskConical className={cls} />;
    case "lightbulb":
      return <Lightbulb className={cls} />;
    case "users":
      return <Users className={cls} />;
    case "credit-card":
      return <CreditCard className={cls} />;
    case "files":
      return <Files className={cls} />;
    case "id-card":
      return <IdCard className={cls} />;
    case "award":
      return <Award className={cls} />;
    case "bell":
      return <Bell className={cls} />;
    case "life-buoy":
      return <LifeBuoy className={cls} />;
    case "settings":
      return <Settings className={cls} />;
  }
}

const GROUPS: StudentNavItem["group"][] = [
  "Overview",
  "Programmes",
  "Research & Growth",
  "Credentials",
  "Account",
];

type StudentShellProps = {
  studentName: string;
  studentEmail: string;
  avatarUrl: string | null;
  unreadNotifications: number;
  children: ReactNode;
};

export function StudentShell({
  studentName,
  studentEmail,
  avatarUrl,
  unreadNotifications,
  children,
}: StudentShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = studentName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "S";

  const handleLogout = async () => {
    setLoggingOut(true);
    await signOut({ callbackUrl: "/login" });
  };

  const renderNavLinks = (isMobile: boolean) => (
    <nav aria-label="Student portal navigation" className="flex-1 overflow-y-auto px-3 py-4">
      <div className="space-y-5">
        {GROUPS.map((group) => {
          const items = STUDENT_NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group}>
              {(!collapsed || isMobile) && (
                <p className="mb-2 px-3 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-secondary/75">
                  {group}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = pathname === item.href;
                  const showBadge =
                    item.href === "/student/notifications" &&
                    unreadNotifications > 0;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => isMobile && setMobileOpen(false)}
                        title={collapsed && !isMobile ? item.label : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-[0.83rem] font-medium transition-colors",
                          collapsed && !isMobile && "justify-center px-2",
                          active
                            ? "bg-primary text-surface shadow-xs"
                            : "text-espresso/85 hover:bg-soft-beige hover:text-espresso"
                        )}
                      >
                        <NavIcon name={item.icon} />
                        {(!collapsed || isMobile) && (
                          <span className="flex-1 truncate">{item.label}</span>
                        )}
                        {(!collapsed || isMobile) && showBadge && (
                          <span
                            className={cn(
                              "inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold",
                              active
                                ? "bg-champagne text-espresso"
                                : "bg-primary text-surface"
                            )}
                          >
                            {unreadNotifications > 99 ? "99+" : unreadNotifications}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Item 19: Logout */}
      <div className="mt-6 border-t border-border pt-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed && !isMobile ? "Logout" : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[0.83rem] font-medium text-[#7D2E22] transition-colors hover:bg-[#FDF1EE] disabled:opacity-60",
            collapsed && !isMobile && "justify-center px-2"
          )}
        >
          <LogOut className="h-[17px] w-[17px] shrink-0" />
          {(!collapsed || isMobile) && (
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          )}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-navbar transition-[width] duration-250 lg:flex",
          collapsed ? "w-[74px]" : "w-[264px]"
        )}
      >
        <div
          className={cn(
            "flex h-[70px] items-center border-b border-border px-4",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {collapsed ? (
            <Link href="/student/dashboard" aria-label="EcoWeave Student Portal">
              <BrandLogoMark className="h-8 w-8" />
            </Link>
          ) : (
            <Link href="/student/dashboard" aria-label="EcoWeave Student Portal">
              <BrandWordmark showSubtitle={false} />
            </Link>
          )}
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface py-2 text-xs font-medium text-secondary transition-colors hover:bg-soft-beige hover:text-espresso"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-border bg-navbar shadow-xl">
            <div className="flex h-[68px] items-center justify-between border-b border-border px-4">
              <BrandWordmark showSubtitle={false} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-espresso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-border bg-navbar/95 px-4 backdrop-blur-md sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open student navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-espresso lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden sm:block">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-secondary">
                Student Portal
              </p>
              <p className="text-xs font-medium text-espresso">
                EcoWeave Technologies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/student/notifications"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-secondary transition-colors hover:border-primary/50 hover:text-espresso"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[0.6rem] font-bold text-surface">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              href="/student/profile"
              className="flex items-center gap-2.5 rounded-full border border-border bg-surface py-1 pr-3.5 pl-1 transition-colors hover:border-primary/50"
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={studentName}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[0.7rem] font-semibold text-surface">
                  {initials}
                </span>
              )}
              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold leading-none text-espresso">
                  {studentName}
                </p>
                <p className="mt-0.5 max-w-[140px] truncate text-[0.66rem] text-secondary">
                  {studentEmail}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-7 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
