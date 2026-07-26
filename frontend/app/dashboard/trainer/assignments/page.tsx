"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, X, FileCheck2 } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card, Button, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

function AssignmentsInner() {
  const params = useSearchParams();
  const initialCourseId = params.get("courseId") || "";

  const [courses, setCourses] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ courseId: initialCourseId, title: "", description: "", dueDate: "", maxMarks: "100" });
  const [saving, setSaving] = useState(false);
  const [reviewing, setReviewing] = useState<any | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [grading, setGrading] = useState<{ [id: number]: { marksObtained: string; feedback: string } }>({});

  function loadAssignments() {
    api.get("/assignments").then((r) => setAssignments(r.data.assignments || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer").then((r) => setCourses(r.data.courses || [])).catch(() => {});
    loadAssignments();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.courseId) return alert("Select a course first");
    setSaving(true);
    try {
      await api.post("/assignments", { ...form, courseId: Number(form.courseId), maxMarks: Number(form.maxMarks) });
      setShowForm(false);
      setForm({ courseId: initialCourseId, title: "", description: "", dueDate: "", maxMarks: "100" });
      loadAssignments();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to create assignment");
    } finally {
      setSaving(false);
    }
  }

  async function openReview(a: any) {
    setReviewing(a);
    const { data } = await api.get(`/assignments/${a.id}/submissions`);
    setSubmissions(data.submissions || []);
  }

  async function saveGrade(submissionId: number) {
    const g = grading[submissionId];
    if (!g) return;
    await api.patch(`/assignments/submissions/${submissionId}/grade`, {
      marksObtained: Number(g.marksObtained) || 0,
      feedback: g.feedback,
    });
    if (reviewing) openReview(reviewing);
  }

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">Assignments</h1>
        <Button onClick={() => setShowForm(true)} className="gap-1.5"><Plus size={15} /> New Assignment</Button>
      </div>

      {assignments.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No assignments created yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assignments.map((a) => (
            <Card key={a.id} className="p-5">
              <Badge tone="primary">{a.course?.title}</Badge>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{a.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-ink/60 dark:text-white/60">{a.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-ink/50 dark:border-dark-line dark:text-white/50">
                <span>{a._count?.submissions ?? 0} submissions</span>
                {a.dueDate && <span>Due {new Date(a.dueDate).toLocaleDateString()}</span>}
              </div>
              <Button variant="outline" className="mt-4 w-full gap-1.5" onClick={() => openReview(a)}>
                <FileCheck2 size={14} /> Review Submissions
              </Button>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title="New Assignment">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Course" value={form.courseId} onChange={(v) => setForm({ ...form, courseId: v })}
              options={courses.map((c) => ({ value: String(c.id), label: c.title }))} />
            <Field label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
            <TextArea label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} required />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Due Date" type="date" value={form.dueDate} onChange={(v) => setForm({ ...form, dueDate: v })} />
              <Field label="Max Marks" type="number" value={form.maxMarks} onChange={(v) => setForm({ ...form, maxMarks: v })} />
            </div>
            <Button type="submit" disabled={saving} className="w-full">{saving ? "Creating…" : "Create Assignment"}</Button>
          </form>
        </Modal>
      )}

      {reviewing && (
        <Modal onClose={() => setReviewing(null)} title={`Submissions — ${reviewing.title}`} wide>
          {submissions.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink/55 dark:text-white/55">No submissions yet.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((s) => (
                <div key={s.id} className="rounded-xl border border-line p-4 dark:border-dark-line">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink dark:text-white">{s.student.name}</p>
                      <p className="text-xs text-ink/45 dark:text-white/45">{s.student.email}</p>
                    </div>
                    <Badge tone={s.status === "REVIEWED" ? "grow" : "accent"}>{s.status}</Badge>
                  </div>
                  {s.fileUrl && (
                    <a href={s.fileUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
                      View submitted file →
                    </a>
                  )}
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <input
                      type="number"
                      placeholder={`Marks / ${reviewing.maxMarks}`}
                      defaultValue={s.marksObtained ?? ""}
                      onChange={(e) => setGrading({ ...grading, [s.id]: { ...grading[s.id], marksObtained: e.target.value, feedback: grading[s.id]?.feedback ?? s.feedback ?? "" } })}
                      className="col-span-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg"
                    />
                    <input
                      type="text"
                      placeholder="Feedback"
                      defaultValue={s.feedback ?? ""}
                      onChange={(e) => setGrading({ ...grading, [s.id]: { ...grading[s.id], feedback: e.target.value, marksObtained: grading[s.id]?.marksObtained ?? String(s.marksObtained ?? "") } })}
                      className="col-span-2 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg"
                    />
                  </div>
                  <Button variant="outline" className="mt-3" onClick={() => saveGrade(s.id)}>Save Grade</Button>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </DashboardShell>
  );
}

export default function TrainerAssignmentsPage() {
  return (
    <Suspense fallback={null}>
      <AssignmentsInner />
    </Suspense>
  );
}

function Modal({ children, onClose, title, wide }: { children: React.ReactNode; onClose: () => void; title: string; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
      <Card className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[85vh] overflow-y-auto p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-ink/40 hover:text-ink dark:text-white/40 dark:hover:text-white"><X size={18} /></button>
        </div>
        {children}
      </Card>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
    </div>
  );
}

function TextArea({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <textarea required={required} value={value} onChange={(e) => onChange(e.target.value)} rows={3}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <select required value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white">
        <option value="">Select…</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
