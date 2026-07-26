"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentAttendancePage() {
  const [data, setData] = useState({ records: [] as any[], total: 0, present: 0, percentage: 0 });

  useEffect(() => {
    if (!getUser()) return;
    api.get("/attendance/me").then((r) => setData(r.data)).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Attendance</h1>

      <div className="mb-6 grid gap-5 sm:grid-cols-3">
        <Card className="p-5"><p className="font-display text-2xl font-bold text-ink dark:text-white">{data.total}</p><p className="text-xs text-ink/50 dark:text-white/50">Total Classes</p></Card>
        <Card className="p-5"><p className="font-display text-2xl font-bold text-grow">{data.present}</p><p className="text-xs text-ink/50 dark:text-white/50">Attended</p></Card>
        <Card className="p-5"><p className="font-display text-2xl font-bold text-primary">{data.percentage}%</p><p className="text-xs text-ink/50 dark:text-white/50">Attendance Rate</p></Card>
      </div>

      <Card className="overflow-hidden">
        {data.records.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No attendance history yet.</p>
        ) : (
          <div className="divide-y divide-line dark:divide-dark-line">
            {data.records.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium text-ink dark:text-white">{r.liveClass.title}</p>
                  <p className="text-xs text-ink/45 dark:text-white/45">{r.liveClass.course?.title} • {new Date(r.liveClass.scheduledAt).toLocaleDateString()}</p>
                </div>
                {r.present ? (
                  <Badge tone="grow"><span className="flex items-center gap-1"><CheckCircle2 size={12} /> Present</span></Badge>
                ) : (
                  <Badge tone="accent"><span className="flex items-center gap-1"><XCircle size={12} /> Absent</span></Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}
