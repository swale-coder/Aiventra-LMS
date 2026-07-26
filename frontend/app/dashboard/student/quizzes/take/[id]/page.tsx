"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Clock, Trophy, ArrowLeft } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Button, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function TakeQuizPage() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const wantsLeaderboard = search.get("leaderboard") === "1";

  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<{ [qid: number]: number }>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [result, setResult] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(async () => {
    if (!quiz || submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/quizzes/${id}/submit`, { answers });
      setResult(data);
      const lb = await api.get(`/quizzes/${id}/leaderboard`);
      setLeaderboard(lb.data.leaderboard || []);
    } catch (err: any) {
      setError(err?.friendlyMessage || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  }, [quiz, answers, id, submitting]);

  useEffect(() => {
    if (!getUser()) return;
    if (wantsLeaderboard) {
      api.get(`/quizzes/${id}/leaderboard`).then((r) => setLeaderboard(r.data.leaderboard || [])).catch(() => {});
      return;
    }
    api
      .get(`/quizzes/${id}/take`)
      .then((r) => {
        setQuiz(r.data.quiz);
        setSecondsLeft(r.data.quiz.durationMin * 60);
      })
      .catch((err) => {
        if (err.response?.status === 409) setError("You've already attempted this quiz.");
        else setError(err?.friendlyMessage || "Couldn't load quiz");
      });
  }, [id, wantsLeaderboard]);

  useEffect(() => {
    if (secondsLeft === null || result) return;
    if (secondsLeft <= 0) {
      submit();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : s)), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result, submit]);

  if (wantsLeaderboard) {
    return (
      <DashboardShell navItems={studentNavItems} roleLabel="Student">
        <button onClick={() => router.back()} className="mb-4 flex items-center gap-1.5 text-sm text-ink/55 hover:text-ink dark:text-white/55"><ArrowLeft size={14} /> Back</button>
        <h1 className="mb-6 flex items-center gap-2 font-display text-xl font-semibold text-ink dark:text-white"><Trophy size={20} className="text-accent" /> Leaderboard</h1>
        <Card className="divide-y divide-line p-2 dark:divide-dark-line">
          {leaderboard.map((a, i) => (
            <div key={a.id} className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-3 text-sm text-ink dark:text-white"><span className="font-mono text-xs text-ink/40 dark:text-white/40">#{i + 1}</span>{a.student.name}</span>
              <span className="font-display font-bold text-primary">{a.score}</span>
            </div>
          ))}
        </Card>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell navItems={studentNavItems} roleLabel="Student">
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">{error}</Card>
      </DashboardShell>
    );
  }

  if (result) {
    return (
      <DashboardShell navItems={studentNavItems} roleLabel="Student">
        <Card className="mx-auto max-w-md p-10 text-center">
          <Trophy className="mx-auto text-accent" size={36} />
          <h1 className="mt-4 font-display text-2xl font-bold text-ink dark:text-white">Quiz Submitted!</h1>
          <p className="mt-2 text-3xl font-display font-bold text-primary">{result.attempt.score} / {result.totalMarks}</p>
          <Button className="mt-6" onClick={() => router.push(`/dashboard/student/quizzes/take/${id}?leaderboard=1`)}>View Leaderboard</Button>
        </Card>
      </DashboardShell>
    );
  }

  if (!quiz) {
    return (
      <DashboardShell navItems={studentNavItems} roleLabel="Student">
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">Loading quiz…</Card>
      </DashboardShell>
    );
  }

  const mins = secondsLeft !== null ? Math.floor(secondsLeft / 60) : 0;
  const secs = secondsLeft !== null ? secondsLeft % 60 : 0;

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">{quiz.title}</h1>
        <Badge tone={secondsLeft !== null && secondsLeft < 60 ? "accent" : "primary"}>
          <span className="flex items-center gap-1.5"><Clock size={13} /> {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}</span>
        </Badge>
      </div>

      <div className="space-y-5">
        {quiz.questions.map((q: any, i: number) => (
          <Card key={q.id} className="p-5">
            <p className="font-medium text-ink dark:text-white">{i + 1}. {q.question}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt: string, oi: number) => (
                <label key={oi} className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                  answers[q.id] === oi ? "border-primary bg-primary-light text-primary-dark" : "border-line hover:border-ink/25 dark:border-dark-line dark:text-white"
                }`}>
                  <input type="radio" name={`q-${q.id}`} className="hidden" checked={answers[q.id] === oi} onChange={() => setAnswers({ ...answers, [q.id]: oi })} />
                  {opt}
                </label>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Button onClick={submit} disabled={submitting} className="mt-6 w-full">{submitting ? "Submitting…" : "Submit Quiz"}</Button>
    </DashboardShell>
  );
}
