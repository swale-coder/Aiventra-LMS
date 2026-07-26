"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, X } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function AdminUsersPage() {
  const [tab, setTab] = useState<"STUDENT" | "TRAINER">("STUDENT");
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", designation: "" });
  const [saving, setSaving] = useState(false);

  function load(role: string) {
    api.get(`/users?role=${role}`).then((r) => setUsers(r.data.users || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load(tab);
  }, [tab]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/users", { ...form, role: "TRAINER" });
      setForm({ name: "", email: "", password: "", designation: "" });
      setShowForm(false);
      load(tab);
    } catch {
      alert("Failed to create trainer");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(id: number) {
    await api.patch(`/users/${id}/status`);
    load(tab);
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 rounded-full border border-line bg-white p-1">
          {(["STUDENT", "TRAINER"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === t ? "bg-primary text-white" : "text-ink/60"}`}>
              {t === "STUDENT" ? "Students" : "Trainers"}
            </button>
          ))}
        </div>
        {tab === "TRAINER" && <Button onClick={() => setShowForm(!showForm)}><Plus size={16} /> Add Trainer</Button>}
      </div>

      {showForm && tab === "TRAINER" && (
        <Card className="mb-8 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">Add Trainer</h2>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-ink/40" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
              <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Designation" value={form.designation} onChange={(v) => setForm({ ...form, designation: v })} />
              <Input label="Temporary Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Create Trainer Account"}</Button>
          </form>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-6 text-center text-ink/40">No {tab.toLowerCase()}s yet.</td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium text-ink">{u.name}</td>
                <td className="px-5 py-3 text-ink/60">{u.email}</td>
                <td className="px-5 py-3"><Badge tone={u.isActive ? "grow" : "accent"}>{u.isActive ? "Active" : "Inactive"}</Badge></td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => toggleStatus(u.id)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink/65 hover:bg-ink/5">
                    {u.isActive ? "Deactivate" : "Activate"}
                  </button>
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
