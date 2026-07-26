"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Users, ClipboardList, HelpCircle, Video, Inbox } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function TrainerDashboard() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalAssignments: 0,
    totalQuizzes: 0,
    upcomingLiveClasses: 0,
    pendingSubmissions: 0,
    courses: [] as any[],
  });

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Trainer Overview</h1>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={<BookOpen size={18} />} label="My Courses" value={stats.totalCourses} />
        <StatCard icon={<Users size={18} />} label="Total Students" value={stats.totalStudents} />
        <StatCard icon={<ClipboardList size={18} />} label="Assignments Posted" value={stats.totalAssignments} />
        <StatCard icon={<HelpCircle size={18} />} label="Quizzes Created" value={stats.totalQuizzes} />
        <StatCard icon={<Video size={18} />} label="Upcoming Live Classes" value={stats.upcomingLiveClasses} />
        <StatCard icon={<Inbox size={18} />} label="Pending Submissions" value={stats.pendingSubmissions} accent />
      </div>

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold text-ink dark:text-white">My Courses</h2>
      {stats.courses.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">
          No courses assigned to you yet. Reach out to your Admin to get assigned as an instructor.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.courses.map((c: any) => (
            <Card key={c.id} className="p-5">
              <p className="font-display font-semibold text-ink dark:text-white">{c.title}</p>
              <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{c._count?.enrollments ?? 0} students enrolled</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
                <Link href={`/dashboard/trainer/assignments?courseId=${c.id}`} className="rounded-full bg-primary-light px-3 py-1 text-primary-dark">Assignments</Link>
                <Link href={`/dashboard/trainer/quizzes?courseId=${c.id}`} className="rounded-full bg-accent-light px-3 py-1 text-accent-dark">Quizzes</Link>
                <Link href={`/dashboard/trainer/live-classes?courseId=${c.id}`} className="rounded-full bg-grow-light px-3 py-1 text-grow">Live Classes</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent?: boolean }) {
  return (
    <Card className="p-5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent ? "bg-accent-light text-accent-dark" : "bg-primary-light text-primary"}`}>{icon}</span>
      <p className="mt-3 font-display text-2xl font-bold text-ink dark:text-white">{value}</p>
      <p className="text-xs text-ink/50 dark:text-white/50">{label}</p>
    </Card>
  );
}
