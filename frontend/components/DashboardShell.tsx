"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut } from "lucide-react";
import { getUser, clearSession } from "@/lib/api";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

export default function DashboardShell({
  navItems,
  roleLabel,
  children,
}: {
  navItems: NavItem[];
  roleLabel: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      window.location.href = "/login";
      return;
    }
    setUser(u);
  }, []);

  function handleLogout() {
    clearSession();
    window.location.href = "/login";
  }

  if (!user) return <div className="container-iway py-20 text-center text-ink/50">Loading…</div>;

  return (
    <div className="flex min-h-[85vh] border-t border-line dark:border-dark-line">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-white px-4 py-6 dark:border-dark-line dark:bg-dark-surface lg:block">
        <div className="mb-8 flex items-center gap-2 px-2 font-display text-base font-bold text-ink dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white"><GraduationCap size={16} /></span>
          IWAY LMS
        </div>
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-ink/40 dark:text-white/40">{roleLabel}</p>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                pathname === item.href
                  ? "bg-primary-light text-primary-dark dark:bg-primary/20 dark:text-white"
                  : "text-ink/65 hover:bg-ink/5 dark:text-white/65 dark:hover:bg-white/5"
              }`}
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
        <button onClick={handleLogout} className="mt-8 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/55 hover:bg-ink/5 dark:text-white/55 dark:hover:bg-white/5">
          <LogOut size={16} /> Log Out
        </button>
        <div className="mt-10 px-2 text-[11px] text-ink/35 dark:text-white/35">Developed by Aiventra AI</div>
      </aside>

      <div className="flex-1">
        <div className="flex items-center justify-between border-b border-line bg-white px-6 py-4 dark:border-dark-line dark:bg-dark-surface lg:hidden">
          <span className="font-display font-semibold dark:text-white">IWAY LMS</span>
          <button onClick={handleLogout} className="text-sm text-ink/55 dark:text-white/55">Log Out</button>
        </div>
        <div className="px-5 py-8 sm:px-8">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-ink/50 dark:text-white/50">Welcome back, <span className="font-medium text-ink dark:text-white">{user.name}</span></p>
            <div className="flex items-center gap-2">
              <NotificationBell />
              <ThemeToggle />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
