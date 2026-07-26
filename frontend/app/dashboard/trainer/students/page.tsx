"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function TrainerStudentsPage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer/students").then((r) => setEnrollments(r.data.enrollments || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Students</h1>
      <Card className="overflow-hidden">
        {enrollments.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No students enrolled in your courses yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-ink/[0.02] text-left text-xs uppercase tracking-wide text-ink/45 dark:border-dark-line dark:bg-white/[0.02] dark:text-white/45">
              <tr>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Progress</th>
                <th className="px-5 py-3">Enrolled</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e: any) => (
                <tr key={e.id} className="border-b border-line/60 last:border-0 dark:border-dark-line/60">
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink dark:text-white">{e.student.name}</p>
                    <p className="text-xs text-ink/45 dark:text-white/45">{e.student.email}</p>
                  </td>
                  <td className="px-5 py-3 text-ink/70 dark:text-white/70">{e.course?.title}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-line dark:bg-dark-line">
                        <div className="h-full rounded-full bg-grow" style={{ width: `${e.progress}%` }} />
                      </div>
                      <span className="text-xs text-ink/50 dark:text-white/50">{e.progress}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-ink/45 dark:text-white/45">{new Date(e.enrolledAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </DashboardShell>
  );
}
