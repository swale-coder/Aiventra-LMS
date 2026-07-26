"use client";

import { useEffect, useState } from "react";
import { ExternalLink, CheckCircle2, XCircle } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentLiveClassesPage() {
  const [liveClasses, setLiveClasses] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/live-classes/me").then((r) => setLiveClasses(r.data.liveClasses || [])).catch(() => {});
  }, []);

  const upcoming = liveClasses.filter((c) => new Date(c.scheduledAt) > new Date());
  const past = liveClasses.filter((c) => new Date(c.scheduledAt) <= new Date());

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Live Classes</h1>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink/45 dark:text-white/45">Upcoming</h2>
      {upcoming.length === 0 ? (
        <Card className="mb-8 p-6 text-center text-sm text-ink/55 dark:text-white/55">No upcoming live classes.</Card>
      ) : (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((c) => (
            <Card key={c.id} className="p-5">
              <Badge tone="grow">Upcoming</Badge>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{c.title}</p>
              <p className="text-xs text-ink/50 dark:text-white/50">{c.course?.title}</p>
              <p className="mt-2 text-sm text-ink/70 dark:text-white/70">{new Date(c.scheduledAt).toLocaleString()}</p>
              <a href={c.joinUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark">
                <ExternalLink size={13} /> Join Class
              </a>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink/45 dark:text-white/45">Past</h2>
      {past.length === 0 ? (
        <Card className="p-6 text-center text-sm text-ink/55 dark:text-white/55">No past classes yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {past.map((c) => (
            <Card key={c.id} className="p-5">
              <p className="font-display font-semibold text-ink dark:text-white">{c.title}</p>
              <p className="text-xs text-ink/50 dark:text-white/50">{c.course?.title} • {new Date(c.scheduledAt).toLocaleDateString()}</p>
              <div className="mt-3">
                {c.myAttendance?.present ? (
                  <Badge tone="grow"><span className="flex items-center gap-1"><CheckCircle2 size={12} /> Attended</span></Badge>
                ) : (
                  <Badge tone="accent"><span className="flex items-center gap-1"><XCircle size={12} /> Not marked present</span></Badge>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
