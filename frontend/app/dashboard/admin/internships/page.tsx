"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

const emptyForm = { title: "", description: "", category: "AI", thumbnail: "", duration: "", price: "", mentorId: "" };
const categories = ["AI", "Web Development", "Cloud Computing", "Data Science", "Custom"];

export default function AdminInternshipsPage() {
  const [internships, setInternships] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function loadInternships() {
    api.get("/internships?all=true").then((r) => setInternships(r.data.internships || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    loadInternships();
    api.get("/users?role=TRAINER").then((r) => setTrainers(r.data.users || [])).catch(() => {});
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(i: any) {
    setEditingId(i.id);
    setForm({ title: i.title, description: i.description, category: i.category, thumbnail: i.thumbnail || "", duration: i.duration || "", price: String(i.price), mentorId: i.mentor?.id ? String(i.mentor.id) : "" });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) || 0, mentorId: form.mentorId || null };
      if (editingId) await api.put(`/internships/${editingId}`, payload);
      else await api.post("/internships", payload);
      setShowForm(false);
      loadInternships();
    } catch {
      alert("Failed to save internship");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(id: number) {
    await api.patch(`/internships/${id}/publish`);
    loadInternships();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this internship?")) return;
    await api.delete(`/internships/${id}`);
    loadInternships();
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">Manage Internships</h1>
        <Button onClick={openCreate}><Plus size={16} /> New Internship</Button>
      </div>

      {showForm && (
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">{editingId ? "Edit Internship" : "Create Internship"}</h2>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-ink/40" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Internship Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Description</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary">
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <Input label="Thumbnail URL" value={form.thumbnail} onChange={(v) => setForm({ ...form, thumbnail: v })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Mentor</label>
              <select value={form.mentorId} onChange={(e) => setForm({ ...form, mentorId: e.target.value })}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary">
                <option value="">— Select trainer —</option>
                {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Duration (e.g. 4 Weeks)" value={form.duration} onChange={(v) => setForm({ ...form, duration: v })} />
              <Input label="Price (₹)" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} />
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Update Internship" : "Create Internship"}</Button>
          </form>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {internships.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">No internships yet — create your first one.</td></tr>
            )}
            {internships.map((i) => (
              <tr key={i.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium text-ink">{i.title}</td>
                <td className="px-5 py-3 text-ink/60">{i.category}</td>
                <td className="px-5 py-3 text-ink/60">₹{Number(i.price).toLocaleString("en-IN")}</td>
                <td className="px-5 py-3"><Badge tone={i.status === "PUBLISHED" ? "grow" : "accent"}>{i.status}</Badge></td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-2">
                    <IconBtn onClick={() => togglePublish(i.id)} title={i.status === "PUBLISHED" ? "Unpublish" : "Publish"}>
                      {i.status === "PUBLISHED" ? <EyeOff size={15} /> : <Eye size={15} />}
                    </IconBtn>
                    <IconBtn onClick={() => openEdit(i)} title="Edit"><Pencil size={15} /></IconBtn>
                    <IconBtn onClick={() => handleDelete(i.id)} title="Delete"><Trash2 size={15} className="text-red-500" /></IconBtn>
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
