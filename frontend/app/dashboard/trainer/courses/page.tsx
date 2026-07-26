"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function TrainerCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer").then((r) => setCourses(r.data.courses || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">My Courses</h1>
      {courses.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No courses assigned to you yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c: any) => (
            <Card key={c.id} className="p-5">
              <Badge tone="primary">Course</Badge>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{c.title}</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/50 dark:text-white/50">
                <Users size={13} /> {c._count?.enrollments ?? 0} students enrolled
              </p>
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
