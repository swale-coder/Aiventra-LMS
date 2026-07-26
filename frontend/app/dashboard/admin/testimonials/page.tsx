"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Trash2, X, Star } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ studentName: "", courseName: "", message: "", rating: "5" });
  const [saving, setSaving] = useState(false);

  function load() {
    api.get("/testimonials").then((r) => setTestimonials(r.data.testimonials || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/testimonials", { ...form, rating: Number(form.rating) });
      setForm({ studentName: "", courseName: "", message: "", rating: "5" });
      setShowForm(false);
      load();
    } catch {
      alert("Failed to add testimonial");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this testimonial?")) return;
    await api.delete(`/testimonials/${id}`);
    load();
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">Manage Testimonials</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus size={16} /> Add Testimonial</Button>
      </div>

      {showForm && (
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">New Testimonial</h2>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-ink/40" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Student Name" value={form.studentName} onChange={(v) => setForm({ ...form, studentName: v })} required />
              <Input label="Course / Internship" value={form.courseName} onChange={(v) => setForm({ ...form, courseName: v })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Message</label>
              <textarea required rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Rating</label>
              <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}
                className="rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary">
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
              </select>
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Add Testimonial"}</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <Card key={t.id} className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5 text-accent">
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" />)}
              </div>
              <button onClick={() => handleDelete(t.id)}><Trash2 size={14} className="text-red-500" /></button>
            </div>
            <p className="mt-3 text-sm text-ink/70">&ldquo;{t.message}&rdquo;</p>
            <p className="mt-3 text-sm font-semibold text-ink">{t.studentName}</p>
            <p className="text-xs text-ink/45">{t.courseName}</p>
          </Card>
        ))}
        {testimonials.length === 0 && <p className="text-sm text-ink/40">No testimonials yet.</p>}
      </div>
    </DashboardShell>
  );
}

function Input({ label, value, onChange, required = false }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70">{label}</label>
      <input required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
    </div>
  );
}
