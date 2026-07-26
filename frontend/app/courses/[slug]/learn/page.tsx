"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Circle, FileText, PlayCircle, ChevronRight, Lock } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

type Lesson = { id: number; title: string; type: string; contentUrl?: string | null };
type ModuleT = { id: number; title: string; items: Lesson[] };

export default function CoursePlayerPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();

  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  const storageKey = `iway_progress_${slug}`;

  useEffect(() => {
    const user = getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    Promise.all([api.get(`/courses/${slug}`), api.get("/enrollments/me")])
      .then(([courseRes, enrollRes]) => {
        const c = courseRes.data.course;
        setCourse(c);

        const myEnrollment = (enrollRes.data.enrollments || []).find((e: any) => e.course?.id === c.id);
        if (!myEnrollment) {
          setLoading(false);
          return;
        }
        setEnrollment(myEnrollment);

        const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
        setCompleted(new Set(saved.completed || []));

        const allLessons: Lesson[] = (c.modules || []).flatMap((m: ModuleT) => m.items);
        const resumeId = saved.lastLessonId && allLessons.some((l) => l.id === saved.lastLessonId) ? saved.lastLessonId : allLessons[0]?.id;
        setActiveLessonId(resumeId ?? null);
        setNotes(saved.notes?.[resumeId] || "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const allLessons: Lesson[] = useMemo(() => (course?.modules || []).flatMap((m: ModuleT) => m.items), [course]);
  const activeLesson = allLessons.find((l) => l.id === activeLessonId);
  const activeIndex = allLessons.findIndex((l) => l.id === activeLessonId);

  function persist(next: { completed?: Set<number>; lastLessonId?: number; notesFor?: { id: number; value: string } }) {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    const merged = {
      completed: Array.from(next.completed ?? completed),
      lastLessonId: next.lastLessonId ?? activeLessonId,
      notes: { ...(saved.notes || {}), ...(next.notesFor ? { [next.notesFor.id]: next.notesFor.value } : {}) },
    };
    localStorage.setItem(storageKey, JSON.stringify(merged));
  }

  function selectLesson(id: number) {
    setActiveLessonId(id);
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    setNotes(saved.notes?.[id] || "");
    persist({ lastLessonId: id });
  }

  async function markComplete() {
    if (!activeLessonId) return;
    const next = new Set(completed);
    next.add(activeLessonId);
    setCompleted(next);
    persist({ completed: next });

    if (enrollment) {
      const pct = Math.round((next.size / Math.max(allLessons.length, 1)) * 100);
      api.patch(`/enrollments/${enrollment.id}/progress`, { progress: pct }).catch(() => {});
    }

    // Auto-advance to the next lesson.
    const nextLesson = allLessons[activeIndex + 1];
    if (nextLesson) selectLesson(nextLesson.id);
  }

  if (loading) return <div className="container-iway py-20 text-center text-ink/50 dark:text-white/50">Loading course…</div>;
  if (!course) return <div className="container-iway py-20 text-center text-ink/50 dark:text-white/50">Course not found.</div>;
  if (!enrollment) {
    return (
      <div className="container-iway flex min-h-[60vh] items-center justify-center py-20">
        <Card className="max-w-md p-8 text-center">
          <Lock className="mx-auto mb-3 text-ink/30 dark:text-white/30" size={28} />
          <p className="font-display text-lg font-semibold text-ink dark:text-white">You're not enrolled in this course yet</p>
          <p className="mt-1 text-sm text-ink/55 dark:text-white/55">Enroll from the course page to access the content player.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-[85vh] flex-col lg:flex-row">
      <aside className="w-full shrink-0 border-b border-line bg-white p-4 dark:border-dark-line dark:bg-dark-surface lg:w-80 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <p className="mb-1 font-display text-sm font-semibold text-ink dark:text-white">{course.title}</p>
        <div className="mb-4 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line dark:bg-dark-line">
            <div className="h-full rounded-full bg-grow" style={{ width: `${Math.round((completed.size / Math.max(allLessons.length, 1)) * 100)}%` }} />
          </div>
          <span className="text-xs text-ink/50 dark:text-white/50">{Math.round((completed.size / Math.max(allLessons.length, 1)) * 100)}%</span>
        </div>

        {(course.modules || []).map((m: ModuleT) => (
          <div key={m.id} className="mb-3">
            <p className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-ink/40 dark:text-white/40">{m.title}</p>
            {m.items.map((l) => (
              <button
                key={l.id}
                onClick={() => selectLesson(l.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  activeLessonId === l.id ? "bg-primary-light text-primary-dark" : "text-ink/70 hover:bg-ink/5 dark:text-white/70 dark:hover:bg-white/5"
                }`}
              >
                {completed.has(l.id) ? <CheckCircle2 size={15} className="shrink-0 text-grow" /> : <Circle size={15} className="shrink-0 text-ink/25 dark:text-white/25" />}
                {l.type === "VIDEO" ? <PlayCircle size={14} className="shrink-0" /> : <FileText size={14} className="shrink-0" />}
                <span className="truncate">{l.title}</span>
              </button>
            ))}
          </div>
        ))}
      </aside>

      <main className="flex-1 p-5 sm:p-8">
        {!activeLesson ? (
          <p className="text-sm text-ink/55 dark:text-white/55">This course doesn't have any lessons yet.</p>
        ) : (
          <>
            <Badge tone="primary">{activeLesson.type === "VIDEO" ? "Video Lesson" : "Reading"}</Badge>
            <h1 className="mt-3 font-display text-xl font-semibold text-ink dark:text-white">{activeLesson.title}</h1>

            <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-black dark:border-dark-line">
              {activeLesson.contentUrl ? (
                activeLesson.type === "VIDEO" ? (
                  <div className="aspect-video">
                    <iframe src={activeLesson.contentUrl} className="h-full w-full" allowFullScreen title={activeLesson.title} />
                  </div>
                ) : (
                  <iframe src={activeLesson.contentUrl} className="h-[70vh] w-full bg-white" title={activeLesson.title} />
                )
              ) : (
                <div className="flex aspect-video items-center justify-center text-sm text-white/50">No content URL set for this lesson.</div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <a href={activeLesson.contentUrl || "#"} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary hover:underline">
                Open in new tab / download
              </a>
              <button
                onClick={markComplete}
                className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                {completed.has(activeLesson.id) ? "Next Lesson" : "Mark Complete & Continue"} <ChevronRight size={15} />
              </button>
            </div>

            <div className="mt-6">
              <p className="mb-1.5 text-sm font-medium text-ink/70 dark:text-white/70">My Notes</p>
              <textarea
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (activeLessonId) persist({ notesFor: { id: activeLessonId, value: e.target.value } });
                }}
                rows={4}
                placeholder="Jot down notes for this lesson — saved automatically on this device."
                className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white"
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
