"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, X, BookOpenCheck } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button, Badge } from "@/components/ui";
import CourseContentEditor from "@/components/CourseContentEditor";
import { api, getUser } from "@/lib/api";

const emptyForm = { title: "", description: "", thumbnail: "", duration: "", price: "", syllabusUrl: "", categoryName: "", instructorId: "" };

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [contentCourseId, setContentCourseId] = useState<number | null>(null);

  function loadCourses() {
    api.get("/courses?all=true").then((r) => setCourses(r.data.courses || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    loadCourses();
    api.get("/users?role=TRAINER").then((r) => setTrainers(r.data.users || [])).catch(() => {});
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setContentCourseId(null);
  }

  function openEdit(c: any) {
    setEditingId(c.id);
    setForm({
      title: c.title,
      description: c.description,
      thumbnail: c.thumbnail || "",
      duration: c.duration || "",
      price: String(c.price),
      syllabusUrl: c.syllabusUrl || "",
      categoryName: c.category?.name || "",
      instructorId: c.instructor?.id ? String(c.instructor.id) : "",
    });
    setShowForm(true);
    setContentCourseId(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) || 0, instructorId: form.instructorId || null };
      if (editingId) {
        await api.put(`/courses/${editingId}`, payload);
      } else {
        await api.post("/courses", payload);
      }
      setShowForm(false);
      loadCourses();
    } catch (err) {
      alert("Failed to save course");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(id: number) {
    await api.patch(`/courses/${id}/publish`);
    loadCourses();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this course? This cannot be undone.")) return;
    await api.delete(`/courses/${id}`);
    loadCourses();
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">Manage Courses</h1>
        <Button onClick={openCreate}><Plus size={16} /> New Course</Button>
      </div>

      {showForm && (
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">{editingId ? "Edit Course" : "Create Course"}</h2>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-ink/40" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Course Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Description</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Category (e.g. Artificial Intelligence)" value={form.categoryName} onChange={(v) => setForm({ ...form, categoryName: v })} />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Instructor</label>
                <select value={form.instructorId} onChange={(e) => setForm({ ...form, instructorId: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary">
                  <option value="">— Select trainer —</option>
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {trainers.length === 0 && <p className="mt-1 text-xs text-ink/40">No trainers yet — add one from "Trainers &amp; Students".</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Thumbnail URL" value={form.thumbnail} onChange={(v) => setForm({ ...form, thumbnail: v })} />
              <Input label="Syllabus URL" value={form.syllabusUrl} onChange={(v) => setForm({ ...form, syllabusUrl: v })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Duration (e.g. 8 Weeks)" value={form.duration} onChange={(v) => setForm({ ...form, duration: v })} />
              <Input label="Price (₹)" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Update Course" : "Create Course"}</Button>
            {editingId && <p className="text-xs text-ink/40">Save your changes, then use the "Content" button in the table below to manage modules &amp; lessons.</p>}
          </form>
        </Card>
      )}

      {contentCourseId && <CourseContentEditor courseId={contentCourseId} onClose={() => setContentCourseId(null)} />}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Instructor</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-6 text-center text-ink/40">No courses yet — create your first one.</td></tr>
            )}
            {courses.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium text-ink">{c.title}</td>
                <td className="px-5 py-3 text-ink/60">{c.instructor?.name || "—"}</td>
                <td className="px-5 py-3 text-ink/60">{c.duration}</td>
                <td className="px-5 py-3 text-ink/60">₹{Number(c.price).toLocaleString("en-IN")}</td>
                <td className="px-5 py-3"><Badge tone={c.status === "PUBLISHED" ? "grow" : "accent"}>{c.status}</Badge></td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-2">
                    <IconBtn onClick={() => setContentCourseId(c.id)} title="Manage Content"><BookOpenCheck size={15} /></IconBtn>
                    <IconBtn onClick={() => togglePublish(c.id)} title={c.status === "PUBLISHED" ? "Unpublish" : "Publish"}>
                      {c.status === "PUBLISHED" ? <EyeOff size={15} /> : <Eye size={15} />}
                    </IconBtn>
                    <IconBtn onClick={() => openEdit(c)} title="Edit"><Pencil size={15} /></IconBtn>
                    <IconBtn onClick={() => handleDelete(c.id)} title="Delete"><Trash2 size={15} className="text-red-500" /></IconBtn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}

function Input({ label, value, onChange, type = "text", required = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
    </div>
  );
}

function IconBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink/60 hover:bg-ink/5">
      {children}
    </button>
  );
}
