"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", coverImage: "" });
  const [saving, setSaving] = useState(false);

  function load() {
    api.get("/gallery").then((r) => setAlbums(r.data.albums || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/gallery/albums", form);
      setForm({ title: "", description: "", coverImage: "" });
      setShowForm(false);
      load();
    } catch {
      alert("Failed to create album");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this album and all its items?")) return;
    await api.delete(`/gallery/albums/${id}`);
    load();
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">Manage Gallery</h1>
        <Button onClick={() => setShowForm(!showForm)}><Plus size={16} /> New Album</Button>
      </div>

      {showForm && (
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">Create Album</h2>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-ink/40" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Album Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
            <Input label="Cover Image URL" value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create Album"}</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((a) => (
          <Card key={a.id} className="overflow-hidden">
            <div className="relative h-32 w-full bg-primary-light">
              {a.coverImage && <img src={a.coverImage} alt={a.title} className="h-full w-full object-cover" />}
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-ink">{a.title}</p>
                <p className="text-xs text-ink/45">{a.items?.length || 0} items</p>
              </div>
              <button onClick={() => handleDelete(a.id)}><Trash2 size={16} className="text-red-500" /></button>
            </div>
          </Card>
        ))}
        {albums.length === 0 && <p className="text-sm text-ink/40">No albums yet — create your first one.</p>}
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
