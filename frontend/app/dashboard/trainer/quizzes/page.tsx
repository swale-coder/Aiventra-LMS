"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Trash2, Trophy } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card, Button, Badge } from "@/components/ui";
import { Modal, Field, Select } from "@/components/FormKit";
import { api, getUser } from "@/lib/api";

type Question = { question: string; options: string[]; correctOption: number; marks: number };
const emptyQuestion = (): Question => ({ question: "", options: ["", "", "", ""], correctOption: 0, marks: 1 });

function QuizzesInner() {
  const params = useSearchParams();
  const initialCourseId = params.get("courseId") || "";

  const [courses, setCourses] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [courseId, setCourseId] = useState(initialCourseId);
  const [title, setTitle] = useState("");
  const [durationMin, setDurationMin] = useState("30");
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [saving, setSaving] = useState(false);
  const [leaderboardQuiz, setLeaderboardQuiz] = useState<any | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  function loadQuizzes() {
    api.get("/quizzes").then((r) => setQuizzes(r.data.quizzes || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer").then((r) => setCourses(r.data.courses || [])).catch(() => {});
    loadQuizzes();
  }, []);

  function updateQuestion(i: number, patch: Partial<Question>) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  }
  function updateOption(i: number, oi: number, val: string) {
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, options: q.options.map((o, oidx) => (oidx === oi ? val : o)) } : q)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!courseId) return alert("Select a course first");
    setSaving(true);
    try {
      await api.post("/quizzes", { courseId: Number(courseId), title, durationMin: Number(durationMin), questions });
      setShowForm(false);
      setTitle("");
      setQuestions([emptyQuestion()]);
      loadQuizzes();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to create quiz");
    } finally {
      setSaving(false);
    }
  }

  async function openLeaderboard(q: any) {
    setLeaderboardQuiz(q);
    const { data } = await api.get(`/quizzes/${q.id}/leaderboard`);
    setLeaderboard(data.leaderboard || []);
  }

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">Quizzes</h1>
        <Button onClick={() => setShowForm(true)} className="gap-1.5"><Plus size={15} /> New Quiz</Button>
      </div>

      {quizzes.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No quizzes created yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {quizzes.map((q) => (
            <Card key={q.id} className="p-5">
              <Badge tone="accent">{q.course?.title}</Badge>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{q.title}</p>
              <div className="mt-2 flex gap-4 text-xs text-ink/50 dark:text-white/50">
                <span>{q.questions?.length ?? 0} questions</span>
                <span>{q.durationMin} min</span>
                <span>{q._count?.attempts ?? 0} attempts</span>
              </div>
              <Button variant="outline" className="mt-4 w-full gap-1.5" onClick={() => openLeaderboard(q)}>
                <Trophy size={14} /> View Leaderboard
              </Button>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title="New Quiz" wide>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Select label="Course" value={courseId} onChange={setCourseId} options={courses.map((c) => ({ value: String(c.id), label: c.title }))} />
            <Field label="Quiz Title" value={title} onChange={setTitle} required />
            <Field label="Duration (minutes)" type="number" value={durationMin} onChange={setDurationMin} />

            <div className="space-y-4">
              {questions.map((q, i) => (
                <div key={i} className="rounded-xl border border-line p-4 dark:border-dark-line">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink dark:text-white">Question {i + 1}</p>
                    {questions.length > 1 && (
                      <button type="button" onClick={() => setQuestions((qs) => qs.filter((_, idx) => idx !== i))} className="text-ink/40 hover:text-red-500">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <input required value={q.question} onChange={(e) => updateQuestion(i, { question: e.target.value })} placeholder="Question text"
                    className="mb-3 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 dark:border-dark-line">
                        <input type="radio" name={`correct-${i}`} checked={q.correctOption === oi} onChange={() => updateQuestion(i, { correctOption: oi })} />
                        <input required value={opt} onChange={(e) => updateOption(i, oi, e.target.value)} placeholder={`Option ${oi + 1}`}
                          className="w-full bg-transparent text-sm outline-none dark:text-white" />
                      </label>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <label className="text-xs text-ink/50 dark:text-white/50">Marks</label>
                    <input type="number" min={1} value={q.marks} onChange={(e) => updateQuestion(i, { marks: Number(e.target.value) || 1 })}
                      className="w-20 rounded-lg border border-line px-2 py-1 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => setQuestions((qs) => [...qs, emptyQuestion()])} className="text-sm font-medium text-primary hover:underline">
                + Add another question
              </button>
            </div>

            <Button type="submit" disabled={saving} className="w-full">{saving ? "Creating…" : "Create Quiz"}</Button>
          </form>
        </Modal>
      )}

      {leaderboardQuiz && (
        <Modal onClose={() => setLeaderboardQuiz(null)} title={`Leaderboard — ${leaderboardQuiz.title}`}>
          {leaderboard.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink/55 dark:text-white/55">No attempts yet.</p>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((a, i) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-line px-4 py-2.5 dark:border-dark-line">
                  <span className="flex items-center gap-3 text-sm text-ink dark:text-white">
                    <span className="font-mono text-xs text-ink/40 dark:text-white/40">#{i + 1}</span>
                    {a.student.name}
                  </span>
                  <span className="font-display font-bold text-primary">{a.score}</span>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </DashboardShell>
  );
}

export default function TrainerQuizzesPage() {
  return (
    <Suspense fallback={null}>
      <QuizzesInner />
    </Suspense>
  );
}
