"use client";

import { useEffect, useState } from "react";
import { Upload, CheckCircle2, Clock } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Badge, Button } from "@/components/ui";
import { api, getUser } from "@/lib/api";

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [urls, setUrls] = useState<{ [id: number]: string }>({});
  const [submitting, setSubmitting] = useState<number | null>(null);

  function load() {
    api.get("/assignments/me").then((r) => setAssignments(r.data.assignments || [])).catch(() => {});
  }

  useEffect(() => {
    if (!getUser()) return;
    load();
  }, []);

  async function submit(id: number) {
    const fileUrl = urls[id];
    if (!fileUrl) return alert("Paste a link to your submission (Google Drive, GitHub, etc.)");
    setSubmitting(id);
    try {
      await api.post(`/assignments/${id}/submit`, { fileUrl });
      load();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to submit");
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">Assignments</h1>

      {assignments.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No assignments yet — check back once your trainer posts one.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assignments.map((a) => (
            <Card key={a.id} className="p-5">
              <div className="flex items-start justify-between">
                <Badge tone="primary">{a.course?.title}</Badge>
                {a.mySubmission ? (
                  <Badge tone={a.mySubmission.status === "REVIEWED" ? "grow" : "accent"}>
                    <span className="flex items-center gap-1">
                      {a.mySubmission.status === "REVIEWED" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                      {a.mySubmission.status === "REVIEWED" ? "Graded" : "Submitted"}
                    </span>
                  </Badge>
                ) : null}
              </div>
              <p className="mt-3 font-display font-semibold text-ink dark:text-white">{a.title}</p>
              <p className="mt-1 text-sm text-ink/60 dark:text-white/60">{a.description}</p>
              <p className="mt-2 text-xs text-ink/45 dark:text-white/45">
                {a.dueDate ? `Due ${new Date(a.dueDate).toLocaleDateString()}` : "No due date"} • {a.maxMarks} marks
              </p>

              {a.mySubmission?.status === "REVIEWED" ? (
                <div className="mt-4 rounded-lg bg-grow-light p-3 text-sm text-grow">
                  <p className="font-semibold">Score: {a.mySubmission.marksObtained} / {a.maxMarks}</p>
                  {a.mySubmission.feedback && <p className="mt-1 text-xs">{a.mySubmission.feedback}</p>}
                </div>
              ) : a.mySubmission ? (
                <p className="mt-4 text-xs text-ink/45 dark:text-white/45">Submitted — awaiting review.</p>
              ) : (
                <div className="mt-4 flex gap-2">
                  <input
                    placeholder="Paste submission link"
                    value={urls[a.id] || ""}
                    onChange={(e) => setUrls({ ...urls, [a.id]: e.target.value })}
                    className="flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white"
                  />
                  <Button onClick={() => submit(a.id)} disabled={submitting === a.id} className="gap-1.5 shrink-0">
                    <Upload size={14} /> {submitting === a.id ? "…" : "Submit"}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
