"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HelpCircle, CheckCircle2 } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge, LinkButton } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/quizzes/me").then((r) => setQuizzes(r.data.quizzes || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Quizzes</h1>

      {quizzes.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No quizzes available yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {quizzes.map((q) => (
            <Card key={q.id} className="p-5">
              <div className="flex items-start justify-between">
                <Badge tone="accent">{q.course?.title}</Badge>
                {q.myAttempt && (
                  <Badge tone="grow"><span className="flex items-center gap-1"><CheckCircle2 size={12} /> Completed</span></Badge>
                )}
              </div>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{q.title}</p>
              <p className="mt-1 text-xs text-ink/50 dark:text-white/50">{q._count?.questions ?? 0} questions • {q.durationMin} min • {q.totalMarks} marks</p>

              {q.myAttempt ? (
                <div className="mt-4 rounded-lg bg-grow-light p-3 text-sm font-semibold text-grow">
                  Score: {q.myAttempt.score} / {q.totalMarks}
                  <Link href={`/dashboard/student/quizzes/take/${q.id}?leaderboard=1`} className="ml-2 text-xs font-medium text-primary hover:underline">View Leaderboard</Link>
                </div>
              ) : (
                <LinkButton href={`/dashboard/student/quizzes/take/${q.id}`} variant="primary" className="mt-4 w-full gap-1.5">
                  <HelpCircle size={14} /> Start Quiz
                </LinkButton>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
