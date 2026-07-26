"use client";

import { useEffect, useState, FormEvent, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Video, Trash2, ExternalLink } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card, Button, Badge } from "@/components/ui";
import { Modal, Field, Select } from "@/components/FormKit";
import { api, getUser } from "@/lib/api";

function LiveClassesInner() {
  const params = useSearchParams();
  const initialCourseId = params.get("courseId") || "";

  const [courses, setCourses] = useState<any[]>([]);
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ courseId: initialCourseId, title: "", platform: "GOOGLE_MEET", joinUrl: "", scheduledAt: "", durationMin: "60" });
  const [saving, setSaving] = useState(false);

  function load() {
    api.get("/live-classes").then((r) => setLiveClasses(r.data.liveClasses || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/trainer").then((r) => setCourses(r.data.courses || [])).catch(() => {});
    load();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.courseId) return alert("Select a course first");
    setSaving(true);
    try {
      await api.post("/live-classes", { ...form, courseId: Number(form.courseId), durationMin: Number(form.durationMin) });
      setShowForm(false);
      setForm({ courseId: initialCourseId, title: "", platform: "GOOGLE_MEET", joinUrl: "", scheduledAt: "", durationMin: "60" });
      load();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to schedule live class");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this live class?")) return;
    await api.delete(`/live-classes/${id}`);
    load();
  }

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">Live Classes</h1>
        <Button onClick={() => setShowForm(true)} className="gap-1.5"><Plus size={15} /> Schedule Class</Button>
      </div>

      {liveClasses.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No live classes scheduled yet.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {liveClasses.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start justify-between">
                <Badge tone={new Date(c.scheduledAt) > new Date() ? "grow" : "primary"}>
                  {new Date(c.scheduledAt) > new Date() ? "Upcoming" : "Past"}
                </Badge>
                <button onClick={() => remove(c.id)} className="text-ink/30 hover:text-red-500 dark:text-white/30"><Trash2 size={15} /></button>
              </div>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{c.title}</p>
              <p className="text-xs text-ink/50 dark:text-white/50">{c.course?.title}</p>
              <p className="mt-2 text-sm text-ink/70 dark:text-white/70">{new Date(c.scheduledAt).toLocaleString()}</p>
              <p className="text-xs text-ink/45 dark:text-white/45">{c.durationMin} min • {c.platform === "ZOOM" ? "Zoom" : "Google Meet"}</p>
              <a href={c.joinUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <ExternalLink size={14} /> Join Link
              </a>
              <p className="mt-3 text-xs text-ink/45 dark:text-white/45">{c._count?.attendance ?? 0} attendance records</p>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title="Schedule Live Class">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Course" value={form.courseId} onChange={(v) => setForm({ ...form, courseId: v })}
              options={courses.map((c) => ({ value: String(c.id), label: c.title }))} />
            <Field label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
            <Select label="Platform" value={form.platform} onChange={(v) => setForm({ ...form, platform: v })}
              options={[{ value: "GOOGLE_MEET", label: "Google Meet" }, { value: "ZOOM", label: "Zoom" }]} />
            <Field label="Join URL" value={form.joinUrl} onChange={(v) => setForm({ ...form, joinUrl: v })} required />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Scheduled At" type="datetime-local" value={form.scheduledAt} onChange={(v) => setForm({ ...form, scheduledAt: v })} required />
              <Field label="Duration (min)" type="number" value={form.durationMin} onChange={(v) => setForm({ ...form, durationMin: v })} />
            </div>
            <Button type="submit" disabled={saving} className="w-full gap-1.5"><Video size={15} /> {saving ? "Scheduling…" : "Schedule Class"}</Button>
          </form>
        </Modal>
      )}
    </DashboardShell>
  );
}

export default function TrainerLiveClassesPage() {
  return (
    <Suspense fallback={null}>
      <LiveClassesInner />
    </Suspense>
  );
}
