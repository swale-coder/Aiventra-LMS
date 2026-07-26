"use client";

import { useEffect, useState } from "react";
import { Receipt, CheckCircle2, XCircle, Clock } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge } from "@/components/ui";
import { api, getUser } from "@/lib/api";

const statusMeta: Record<string, { icon: any; tone: "primary" | "accent" | "grow"; label: string }> = {
  PAID: { icon: CheckCircle2, tone: "grow", label: "Paid" },
  CREATED: { icon: Clock, tone: "accent", label: "Pending" },
  FAILED: { icon: XCircle, tone: "primary", label: "Failed" },
};

export default function StudentPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/payments/me").then((r) => setPayments(r.data.payments || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">My Payments</h1>

      {payments.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">
          Your purchase history will show up here once you buy a course or internship.
        </Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line dark:border-dark-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper text-xs uppercase tracking-wide text-ink/45 dark:bg-dark-card dark:text-white/45">
              <tr>
                <th className="px-5 py-3 font-medium">Item</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-dark-line">
              {payments.map((p) => {
                const meta = statusMeta[p.status] || statusMeta.CREATED;
                const Icon = meta.icon;
                return (
                  <tr key={p.id}>
                    <td className="flex items-center gap-2.5 px-5 py-3.5 text-ink dark:text-white">
                      <Receipt size={15} className="shrink-0 text-ink/35 dark:text-white/35" />
                      {p.course?.title || p.internship?.title || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-ink/70 dark:text-white/70">₹{Number(p.amount).toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={meta.tone}>
                        <span className="flex items-center gap-1"><Icon size={12} /> {meta.label}</span>
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-ink/45 dark:text-white/45">{p.razorpayOrderId}</td>
                    <td className="px-5 py-3.5 text-ink/55 dark:text-white/55">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
