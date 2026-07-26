"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, GraduationCap } from "lucide-react";
import { LinkButton } from "./ui";
import { getUser } from "@/lib/api";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import GlobalSearch from "./GlobalSearch";

const navLinks = [
  { href: "/courses", label: "Courses" },
  { href: "/internships", label: "Internships" },
  { href: "/corporate-training", label: "Corporate Training" },
  { href: "/team", label: "Team" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const dashboardHref =
    user?.role === "SUPER_ADMIN" ? "/dashboard/admin" : user?.role === "TRAINER" ? "/dashboard/trainer" : "/dashboard/student";

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur dark:border-dark-line dark:bg-dark-bg/90">
      <div className="container-iway flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-xl font-bold text-ink dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <GraduationCap size={18} />
          </span>
          IWAY <span className="font-normal text-ink/50 dark:text-white/50">LMS</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-ink/70 hover:text-ink transition-colors dark:text-white/70 dark:hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        {user && <div className="hidden flex-1 justify-center md:flex"><GlobalSearch /></div>}

        <div className="hidden lg:flex items-center gap-2">
          <ThemeToggle />
          {user && <NotificationBell />}
          {user ? (
            <LinkButton href={dashboardHref} variant="primary" className="ml-1">
              My Dashboard
            </LinkButton>
          ) : (
            <>
              <LinkButton href="/login" variant="ghost">
                Log In
              </LinkButton>
              <LinkButton href="/register" variant="accent">
                Get Started
              </LinkButton>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          {user && <NotificationBell />}
          <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="text-ink dark:text-white">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-paper px-5 py-4 space-y-4 dark:border-dark-line dark:bg-dark-bg">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block text-sm font-medium text-ink/80 dark:text-white/80">
              {l.label}
            </Link>
          ))}
          <div className="flex gap-3 pt-2">
            {user ? (
              <LinkButton href={dashboardHref} variant="primary" className="w-full">
                My Dashboard
              </LinkButton>
            ) : (
              <>
                <LinkButton href="/login" variant="outline" className="w-full">
                  Log In
                </LinkButton>
                <LinkButton href="/register" variant="accent" className="w-full">
                  Get Started
                </LinkButton>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
