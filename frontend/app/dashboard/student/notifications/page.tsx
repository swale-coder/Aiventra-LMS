"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Button } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentNotificationsPage() {
  const [items, setItems] = useState<any[]>([]);

  function load() {
    api.get("/notifications").then((r) => setItems(r.data.notifications || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load();
  }, []);

  async function markAllRead() {
    await api.patch("/notifications/read-all");
    load();
  }

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">Notifications</h1>
        <Button variant="outline" onClick={markAllRead}>Mark all read</Button>
      </div>

      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <div className="p-10 text-center">
            <Bell className="mx-auto mb-3 text-ink/25 dark:text-white/25" size={28} />
            <p className="text-sm text-ink/55 dark:text-white/55">You're all caught up.</p>
          </div>
        ) : (
          <div className="divide-y divide-line dark:divide-dark-line">
            {items.map((n) => (
              <Link key={n.id} href={n.link || "#"} className={`block px-5 py-4 hover:bg-ink/[0.02] dark:hover:bg-white/[0.02] ${n.read ? "opacity-60" : ""}`}>
                <p className="text-sm font-medium text-ink dark:text-white">{n.title}</p>
                <p className="mt-0.5 text-sm text-ink/55 dark:text-white/55">{n.message}</p>
                <p className="mt-1 text-xs text-ink/35 dark:text-white/35">{new Date(n.createdAt).toLocaleString()}</p>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </DashboardShell>
  );
}
