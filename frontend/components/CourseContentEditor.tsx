"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Card, Button } from "./ui";
import { api } from "@/lib/api";

const lessonTypes = ["VIDEO", "DOC", "ASSIGNMENT", "QUIZ"];

export default function CourseContentEditor({ courseId, onClose }: { courseId: number; onClose: () => void }) {
  const [course, setCourse] = useState<any>(null);
  const [moduleTitle, setModuleTitle] = useState("");
  const [itemForm, setItemForm] = useState<{ moduleId: number | null; title: string; type: string; contentUrl: string }>({
    moduleId: null,
    title: "",
    type: "VIDEO",
    contentUrl: "",
  });

  function load() {
    api.get(`/courses/id/${courseId}`).then((r) => setCourse(r.data.course)).catch(() => {});
  }

  useEffect(() => {
    load();
  }, [courseId]);

  async function addModule(e: FormEvent) {
    e.preventDefault();
    if (!moduleTitle.trim()) return;
    await api.post("/curriculum/modules", { courseId, title: moduleTitle });
    setModuleTitle("");
    load();
  }

  async function deleteModule(id: number) {
    if (!confirm("Delete this module and all its lessons?")) return;
    await api.delete(`/curriculum/modules/${id}`);
    load();
  }

  async function addItem(e: FormEvent) {
    e.preventDefault();
    if (!itemForm.moduleId || !itemForm.title.trim()) return;
    await api.post(`/curriculum/modules/${itemForm.moduleId}/items`, {
      title: itemForm.title,
      type: itemForm.type,
      contentUrl: itemForm.contentUrl,
    });
    setItemForm({ moduleId: null, title: "", type: "VIDEO", contentUrl: "" });
    load();
  }

  async function deleteItem(id: number) {
    await api.delete(`/curriculum/items/${id}`);
    load();
  }

  return (
    <Card className="mb-8 p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-ink">Course Content</h2>
          <p className="text-xs text-ink/45">{course?.title}</p>
        </div>
        <button onClick={onClose}><X size={18} className="text-ink/40" /></button>
      </div>

      {!course ? (
        <p className="text-sm text-ink/45">Loading…</p>
      ) : (
        <div className="space-y-4">
          {(course.modules || []).map((m: any) => (
            <div key={m.id} className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">{m.title}</p>
                <button onClick={() => deleteModule(m.id)}><Trash2 size={15} className="text-red-500" /></button>
              </div>
              <ul className="mt-3 space-y-1.5">
                {(m.items || []).map((item: any) => (
                  <li key={item.id} className="flex items-center justify-between rounded-lg bg-paper px-3 py-2 text-sm text-ink/70">
                    <span><span className="mr-2 rounded bg-primary-light px-1.5 py-0.5 text-[10px] font-bold text-primary-dark">{item.type}</span>{item.title}</span>
                    <button onClick={() => deleteItem(item.id)}><Trash2 size={13} className="text-red-400" /></button>
                  </li>
                ))}
                {(m.items || []).length === 0 && <li className="text-xs text-ink/35">No lessons yet.</li>}
              </ul>

              <form
                onSubmit={(e) => {
                  setItemForm({ ...itemForm, moduleId: m.id });
                  addItem(e);
                }}
                className="mt-3 flex flex-wrap items-end gap-2"
              >
                <input
                  placeholder="Lesson title"
                  value={itemForm.moduleId === m.id ? itemForm.title : ""}
                  onChange={(e) => setItemForm({ moduleId: m.id, title: e.target.value, type: itemForm.type, contentUrl: itemForm.contentUrl })}
                  className="min-w-[160px] flex-1 rounded-lg border border-line px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <select
                  value={itemForm.moduleId === m.id ? itemForm.type : "VIDEO"}
                  onChange={(e) => setItemForm({ ...itemForm, moduleId: m.id, type: e.target.value })}
                  className="rounded-lg border border-line px-2 py-2 text-xs outline-none focus:border-primary"
                >
                  {lessonTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input
                  placeholder="Content URL (optional)"
                  value={itemForm.moduleId === m.id ? itemForm.contentUrl : ""}
                  onChange={(e) => setItemForm({ ...itemForm, moduleId: m.id, contentUrl: e.target.value })}
                  className="min-w-[140px] flex-1 rounded-lg border border-line px-3 py-2 text-xs outline-none focus:border-primary"
                />
                <button type="submit" className="flex h-8 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-white">
                  <Plus size={13} /> Add Lesson
                </button>
              </form>
            </div>
          ))}

          <form onSubmit={addModule} className="flex items-end gap-2 border-t border-line pt-4">
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-medium text-ink/60">New Module Title</label>
              <input
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                placeholder="e.g. Module 3: Deployment"
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <Button type="submit"><Plus size={15} /> Add Module</Button>
          </form>
        </div>
      )}
    </Card>
  );
}
