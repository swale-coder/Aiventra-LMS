"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

const statusTone: Record<string, "primary" | "accent" | "grow"> = {
  PAID: "grow",
  CREATED: "accent",
  FAILED: "primary",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/payments").then((r) => setPayments(r.data.payments || [])).catch(() => {});
  }, []);

  const totalRevenue = payments.filter((p) => p.status === "PAID").reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Super Admin">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink">Payments</h1>
        <p className="text-sm text-ink/55">
          Total revenue (paid): <span className="font-semibold text-ink">₹{totalRevenue.toLocaleString("en-IN")}</span>
        </p>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-ink/[0.02] text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-3">Student</th>
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Amount</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Order ID</th>
              <th className="px-5 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-6 text-center text-ink/40">No payments yet.</td></tr>
            )}
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0 align-top">
                <td className="px-5 py-3 text-ink">
                  {p.student?.name}
                  <br />
                  <span className="text-xs text-ink/40">{p.student?.email}</span>
                </td>
                <td className="px-5 py-3 text-ink/65">{p.course?.title || p.internship?.title || "—"}</td>
                <td className="px-5 py-3 text-ink/65">₹{Number(p.amount).toLocaleString("en-IN")}</td>
                <td className="px-5 py-3">
                  <Badge tone={statusTone[p.status] || "accent"}>{p.status}</Badge>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-ink/45">{p.razorpayOrderId}</td>
                <td className="px-5 py-3 text-ink/55">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}
