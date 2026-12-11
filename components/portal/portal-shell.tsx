"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  BookOpenCheck,
  CalendarCheck,
  ClipboardList,
  FileBarChart,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  Menu,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { LogoutButton } from "@/components/common/logout-button";
import { ModeToggle } from "@/components/common/mode-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/feed", label: "Class feed", icon: Megaphone },
      { href: "/admin/batches", label: "Batches", icon: GraduationCap },
      { href: "/admin/students", label: "Students", icon: Users },
    ],
  },
  {
    title: "Daily Operations",
    items: [
      { href: "/admin/attendance", label: "Mark attendance", icon: CalendarCheck },
      { href: "/admin/activities", label: "Daily activity", icon: BookOpenCheck },
      { href: "/admin/assignments", label: "Assignments", icon: ClipboardList },
      { href: "/admin/todos", label: "Daily to-dos", icon: ListChecks },
    ],
  },
  {
    title: "Insights",
    items: [{ href: "/admin/reports", label: "Reports & analytics", icon: FileBarChart }],
  },
];

const STUDENT_NAV: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { href: "/student", label: "Dashboard", icon: LayoutDashboard },
      { href: "/student/feed", label: "Class feed", icon: Megaphone },
    ],
  },
  {
    title: "My Learning",
    items: [
      { href: "/student/attendance", label: "My attendance", icon: CalendarCheck },
      { href: "/student/activity", label: "Daily activity", icon: BookOpenCheck },
      { href: "/student/assignments", label: "Assignments", icon: ClipboardList },
      { href: "/courses", label: "Learning Hub", icon: BookOpen },
    ],
  },
];

interface PortalShellProps {
  role: "admin" | "student";
  user: { name: string; email: string; batchName?: string | null };
  children: React.ReactNode;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return initials || "AS";
}

const EASE = [0.19, 1, 0.22, 1] as const;

export function PortalShell({ role, user, children }: PortalShellProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const nav = role === "admin" ? ADMIN_NAV : STUDENT_NAV;
  const home = role === "admin" ? "/admin" : "/student";
  const loginPath = `${home}/login`;
  const roleLabel = role === "admin" ? "Trainer Admin" : "Student Portal";

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function isActive(href: string): boolean {
    if (href === home) return pathname === home;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const navLinks = (
    <nav className="flex flex-col gap-5">
      {nav.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200",
                  active
                    ? "bg-white/10 font-medium text-white shadow-xs"
                    : "text-slate-300/80 hover:bg-white/5 hover:text-white"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={`portal-nav-active-${role}`}
                    className="absolute left-0.5 top-2.5 h-5 w-[3px] rounded-full bg-cyan-400"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-cyan-300" : "text-slate-400")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Link href={home} className="flex items-center gap-2.5 group">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white shadow-sm">
        <img
          src="/profile-img.svg"
          alt="Amol Shukla"
          className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-tight text-white">
          Amol Shukla
        </p>
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-cyan-300/85">
          {roleLabel}
        </p>
      </div>
    </Link>
  );

  const mobileBrand = (
    <Link href={home} className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold text-white">
        AS
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-tight text-foreground">
          Amol Shukla
        </p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {roleLabel}
        </p>
      </div>
    </Link>
  );

  const userBlock = (
    <div className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/80 to-cyan-500/80 text-xs font-bold text-white ring-2 ring-white/10">
          {initialsOf(user.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium leading-tight text-white">
            {user.name}
          </p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
          {user.batchName ? (
            <Badge className="mt-1.5 border-cyan-400/30 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/20">
              {user.batchName}
            </Badge>
          ) : null}
        </div>
      </div>
      <div className="text-slate-200 [&_button]:w-full [&_button]:justify-center [&_button]:border-white/15 [&_button]:bg-white/5 [&_button]:text-slate-200 [&_button:hover]:bg-white/10">
        <LogoutButton redirectTo={loginPath} />
      </div>
    </div>
  );

  return (
    <div className="portal-canvas min-h-screen">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        {mobileBrand}
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </Button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.div
            key="portal-mobile-nav"
            className="sticky top-[57px] z-30 overflow-hidden border-b border-white/10 bg-slate-950 text-slate-100 lg:hidden"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <div className="space-y-4 px-4 py-4">
              {navLinks}
              {userBlock}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex">
        {/* Contrasted Slate-950 Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950 text-slate-100 lg:flex">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
            {brand}
            <div className="text-slate-200 [&_button]:border-white/15 [&_button]:bg-white/5 [&_button]:text-slate-200 [&_button:hover]:bg-white/10">
              <ModeToggle />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-5">{navLinks}</div>
          <div className="border-t border-white/10 p-3">{userBlock}</div>
        </aside>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
