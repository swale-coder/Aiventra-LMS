"use client";

import { X } from "lucide-react";
import { Card } from "./ui";

export function Modal({ children, onClose, title, wide }: { children: React.ReactNode; onClose: () => void; title: string; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
      <Card className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[85vh] overflow-y-auto p-6`}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-ink/40 hover:text-ink dark:text-white/40 dark:hover:text-white"><X size={18} /></button>
        </div>
        {children}
      </Card>
    </div>
  );
}

export function Field({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
    </div>
  );
}

export function TextArea({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <textarea required={required} value={value} onChange={(e) => onChange(e.target.value)} rows={3}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
    </div>
  );
}

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <select required value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white">
        <option value="">Select…</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
