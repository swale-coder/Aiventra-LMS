"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Award, Video, CalendarCheck } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge, LinkButton } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentDashboard() {
  const [stats, setStats] = useState({ enrolledCount: 0, avgProgress: 0, certificatesEarned: 0, enrollments: [] as any[] });
  const [certificates, setCertificates] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/student").then((r) => setStats(r.data)).catch(() => {});
    api.get("/certificates/me").then((r) => setCertificates(r.data.certificates || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard icon={<BookOpen size={18} />} label="Enrolled Programs" value={stats.enrolledCount} />
        <StatCard icon={<CalendarCheck size={18} />} label="Avg. Progress" value={`${stats.avgProgress}%`} />
        <StatCard icon={<Award size={18} />} label="Certificates Earned" value={stats.certificatesEarned} />
      </div>

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold text-ink">My Courses & Internships</h2>
      {stats.enrollments.length === 0 ? (
        <EmptyState text="You haven't enrolled in anything yet." ctaHref="/courses" ctaLabel="Browse Courses" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {stats.enrollments.map((e: any) => {
            const item = e.course || e.internship;
            const CardWrapper = e.course ? Link : "div";
            return (
              <CardWrapper key={e.id} href={e.course ? `/courses/${item?.slug}/learn` : "#"}>
                <Card className="p-5 transition-shadow hover:shadow-lg">
                  <Badge tone={e.course ? "primary" : "accent"}>{e.course ? "Course" : "Internship"}</Badge>
                  <p className="mt-3 font-display font-semibold text-ink dark:text-white">{item?.title}</p>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line dark:bg-dark-line">
                      <div className="h-full rounded-full bg-grow" style={{ width: `${e.progress}%` }} />
                    </div>
                    <span className="text-xs font-medium text-ink/50 dark:text-white/50">{e.progress}%</span>
                  </div>
                </Card>
              </CardWrapper>
            );
          })}
        </div>
      )}

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold text-ink">My Certificates</h2>
      {certificates.length === 0 ? (
        <EmptyState text="Certificates appear here once a course or internship is completed." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {certificates.map((c) => (
            <Card key={c.id} className="flex items-center justify-between p-5">
              <div>
                <p className="font-display font-semibold text-ink">{c.course?.title || c.internship?.title}</p>
                <p className="font-mono text-xs text-ink/45">{c.certificateId}</p>
              </div>
              <Award className="text-accent" size={22} />
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold text-ink">Live Classes & Recordings</h2>
      <Card className="flex items-center gap-4 p-6">
        <Video className="text-primary" size={22} />
        <p className="text-sm text-ink/60">
          Live class schedules and recordings appear inside each enrolled course. Open a course from "My Courses" above to join.
        </p>
      </Card>
    </DashboardShell>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <Card className="p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">{icon}</span>
      <p className="mt-3 font-display text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink/50">{label}</p>
    </Card>
  );
}

function EmptyState({ text, ctaHref, ctaLabel }: { text: string; ctaHref?: string; ctaLabel?: string }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-10 text-center">
      <p className="text-sm text-ink/55">{text}</p>
      {ctaHref && <LinkButton href={ctaHref} variant="primary">{ctaLabel}</LinkButton>}
    </Card>
  );
}
