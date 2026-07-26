"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { api, getUser } from "@/lib/api";

export default function GlobalSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<{ courses: any[]; students: any[]; trainers: any[] }>({
    courses: [],
    students: [],
    trainers: [],
  });
  const ref = useRef<HTMLDivElement>(null);
  const user = getUser();

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults({ courses: [], students: [], trainers: [] });
      return;
    }
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get("/search", { params: { q } });
        setResults(data);
        setOpen(true);
      } catch {
        // ignore
      }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  if (!user || (user.role !== "SUPER_ADMIN" && user.role !== "TRAINER")) return null;

  const hasResults = results.courses.length + results.students.length + results.trainers.length > 0;

  return (
    <div className="relative w-full max-w-xs" ref={ref}>
      <div className="flex items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 py-2 dark:border-white/15 dark:bg-dark-surface">
        <Search size={15} className="text-ink/40 dark:text-white/40" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => q.trim().length >= 2 && setOpen(true)}
          placeholder="Search courses, students…"
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink/35 dark:text-white dark:placeholder:text-white/35"
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-card dark:border-dark-line dark:bg-dark-surface">
          {!hasResults && <p className="px-3 py-6 text-center text-sm text-ink/45 dark:text-white/45">No results for "{q}"</p>}

          {results.courses.length > 0 && (
            <SearchGroup title="Courses">
              {results.courses.map((c) => (
                <Link key={c.id} href={`/courses/${c.slug}`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5">
                  {c.title}
                </Link>
              ))}
            </SearchGroup>
          )}
          {results.students.length > 0 && (
            <SearchGroup title="Students">
              {results.students.map((s) => (
                <div key={s.id} className="rounded-lg px-3 py-2 text-sm">
                  <p className="text-ink dark:text-white">{s.name}</p>
                  <p className="text-xs text-ink/45 dark:text-white/45">{s.email}</p>
                </div>
              ))}
            </SearchGroup>
          )}
          {results.trainers.length > 0 && (
            <SearchGroup title="Trainers">
              {results.trainers.map((t) => (
                <div key={t.id} className="rounded-lg px-3 py-2 text-sm">
                  <p className="text-ink dark:text-white">{t.name}</p>
                  <p className="text-xs text-ink/45 dark:text-white/45">{t.designation || t.email}</p>
                </div>
              ))}
            </SearchGroup>
          )}
        </div>
      )}
    </div>
  );
}

function SearchGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-1 last:mb-0">
      <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink/35 dark:text-white/35">{title}</p>
      {children}
    </div>
  );
}
