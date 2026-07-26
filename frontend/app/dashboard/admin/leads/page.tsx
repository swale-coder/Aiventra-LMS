"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";

const statuses = ["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"];

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);

  function load() {
    api.get("/corporate-leads").then((r) => setLeads(r.data.leads || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load();
  }, []);

  async function updateStatus(id: number, status: string) {
    await api.patch(`/corporate-leads/${id}/status`, { status });
    load();
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink">Corporate Training Leads</h1>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Company</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Training Type</th>
              <th className="px-5 py-3">Message</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-6 text-center text-ink/40">No inquiries yet.</td></tr>
            )}
            {leads.map((l) => (
              <tr key={l.id} className="border-b border-line last:border-0 align-top">
                <td className="px-5 py-3 font-medium text-ink">{l.companyName}</td>
                <td className="px-5 py-3 text-ink/65">{l.contactName}<br /><span className="text-xs text-ink/40">{l.email}</span></td>
                <td className="px-5 py-3 text-ink/65">{l.trainingType || "—"}</td>
                <td className="px-5 py-3 max-w-xs text-ink/55">{l.message || "—"}</td>
                <td className="px-5 py-3">
                  <select value={l.status} onChange={(e) => updateStatus(l.id, e.target.value)}
                    className="rounded-lg border border-line px-2 py-1.5 text-xs font-medium outline-none focus:border-primary">
                    {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}
