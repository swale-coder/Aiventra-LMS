"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Save } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { trainerNavItems } from "@/components/trainerNav";
import { Card, Button, Badge } from "@/components/ui";
import { Select } from "@/components/FormKit";
import { api, getUser } from "@/lib/api";

export default function TrainerAttendancePage() {
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [liveClassId, setLiveClassId] = useState("");
  const [roster, setRoster] = useState<{ student: any; present: boolean }[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/live-classes").then((r) => setLiveClasses(r.data.liveClasses || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!liveClassId) return setRoster([]);
    setSaved(false);
    api.get(`/attendance/live-class/${liveClassId}/roster`).then((r) => setRoster(r.data.roster || [])).catch(() => {});
  }, [liveClassId]);

  function toggle(studentId: number) {
    setRoster((r) => r.map((row) => (row.student.id === studentId ? { ...row, present: !row.present } : row)));
  }

  async function save() {
    setSaving(true);
    try {
      await api.post(`/attendance/live-class/${liveClassId}/mark`, {
        records: roster.map((r) => ({ studentId: r.student.id, present: r.present })),
      });
      setSaved(true);
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell navItems={trainerNavItems} roleLabel="Trainer">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Attendance</h1>

      <Card className="p-5">
        <Select
          label="Select a live class"
          value={liveClassId}
          onChange={setLiveClassId}
          options={liveClasses.map((c) => ({ value: String(c.id), label: `${c.title} — ${new Date(c.scheduledAt).toLocaleString()}` }))}
        />
      </Card>

      {liveClassId && (
        <Card className="mt-5 overflow-hidden">
          {roster.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No students enrolled in this course yet.</p>
          ) : (
            <>
              <div className="divide-y divide-line dark:divide-dark-line">
                {roster.map((r) => (
                  <button
                    key={r.student.id}
                    onClick={() => toggle(r.student.id)}
                    className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-ink/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink dark:text-white">{r.student.name}</p>
                      <p className="text-xs text-ink/45 dark:text-white/45">{r.student.email}</p>
                    </div>
                    {r.present ? (
                      <Badge tone="grow"><span className="flex items-center gap-1"><CheckCircle2 size={13} /> Present</span></Badge>
                    ) : (
                      <Badge tone="accent"><span className="flex items-center gap-1"><XCircle size={13} /> Absent</span></Badge>
                    )}
                  </button>
                ))}
              </div>
              <div className="border-t border-line p-4 dark:border-dark-line">
                <Button onClick={save} disabled={saving} className="gap-1.5">
                  <Save size={15} /> {saving ? "Saving…" : saved ? "Saved ✓" : "Save Attendance"}
                </Button>
              </div>
            </>
          )}
        </Card>
      )}
    </DashboardShell>
  );
}
