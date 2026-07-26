"use client";

import { useEffect, useState } from "react";
import { Users, BookOpen, ClipboardList, Building2, Award, IndianRupee } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function AdminOverview() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeCourses: 0,
    internshipEnrollments: 0,
    corporateLeads: 0,
    certificatesIssued: 0,
    revenue: 0,
  });
  const [leads, setLeads] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/dashboard/admin").then((r) => setStats(r.data)).catch(() => {});
    api.get("/corporate-leads").then((r) => setLeads((r.data.leads || []).slice(0, 5))).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={<Users size={18} />} label="Total Students" value={stats.totalStudents} />
        <StatCard icon={<BookOpen size={18} />} label="Active Courses" value={stats.activeCourses} />
        <StatCard icon={<ClipboardList size={18} />} label="Internship Enrollments" value={stats.internshipEnrollments} />
        <StatCard icon={<Building2 size={18} />} label="Corporate Leads" value={stats.corporateLeads} />
        <StatCard icon={<Award size={18} />} label="Certificates Issued" value={stats.certificatesIssued} />
        <StatCard icon={<IndianRupee size={18} />} label="Revenue (est.)" value={`₹${stats.revenue.toLocaleString("en-IN")}`} />
      </div>

      <h2 className="mb-4 mt-10 font-display text-lg font-semibold text-ink">Recent Corporate Inquiries</h2>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Company</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Training Type</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr><td colSpan={4} className="px-5 py-6 text-center text-ink/40">No corporate inquiries yet.</td></tr>
            )}
            {leads.map((l) => (
              <tr key={l.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3 font-medium text-ink">{l.companyName}</td>
                <td className="px-5 py-3 text-ink/65">{l.contactName} · {l.email}</td>
                <td className="px-5 py-3 text-ink/65">{l.trainingType || "—"}</td>
                <td className="px-5 py-3"><span className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary-dark">{l.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <Card className="p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">{icon}</span>
      <p className="mt-3 font-display text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink/50">{label}</p>
    </Card>
  );
}
