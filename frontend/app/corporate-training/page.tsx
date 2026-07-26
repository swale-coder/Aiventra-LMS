"use client";

import { useState, FormEvent } from "react";
import { Building2, Users, FileBarChart, ShieldCheck } from "lucide-react";
import { SectionHeading, Button, Card } from "@/components/ui";
import { api } from "@/lib/api";

const features = [
  { icon: <Building2 size={20} />, title: "Custom curriculum", desc: "Tailored to your team's tech stack and skill gaps." },
  { icon: <Users size={20} />, title: "Dedicated mentors", desc: "Live-led cohorts with working industry practitioners." },
  { icon: <FileBarChart size={20} />, title: "Progress dashboards", desc: "Reporting for your L&D and engineering managers." },
  { icon: <ShieldCheck size={20} />, title: "Completion certificates", desc: "Verifiable, QR-checked certification for every employee." },
];

export default function CorporateTrainingPage() {
  const [form, setForm] = useState({ companyName: "", contactName: "", email: "", phone: "", trainingType: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      await api.post("/corporate-leads", form);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Corporate Training" title="Training solutions built around your roadmap" description="From a single team upskilling sprint to a company-wide tech academy — IWAY designs the program around your goals." />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-16">
        {features.map((f) => (
          <Card key={f.title} className="p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">{f.icon}</span>
            <h3 className="mt-4 font-display text-base font-semibold text-ink">{f.title}</h3>
            <p className="mt-2 text-sm text-ink/60">{f.desc}</p>
          </Card>
        ))}
      </div>

      <Card className="mx-auto max-w-2xl p-8">
        <h2 className="font-display text-xl font-semibold text-ink">Request a training consultation</h2>
        {status === "done" ? (
          <p className="mt-6 rounded-lg bg-grow-light p-4 text-sm text-grow">
            Thanks — your inquiry has been received. Our corporate training team will reach out within one business day.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Company Name" value={form.companyName} onChange={(v) => setForm({ ...form, companyName: v })} required />
              <Field label="Contact Name" value={form.contactName} onChange={(v) => setForm({ ...form, contactName: v })} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Work Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            </div>
            <Field label="Training Type (e.g. AI, Web Dev, Cloud)" value={form.trainingType} onChange={(v) => setForm({ ...form, trainingType: v })} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Message</label>
              <textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={4}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary"
                placeholder="Tell us about your team size and goals…"
              />
            </div>
            <Button type="submit" disabled={status === "loading"} className="w-full">
              {status === "loading" ? "Submitting…" : "Submit Inquiry"}
            </Button>
            {status === "error" && <p className="text-xs text-red-500">Something went wrong. Please try again.</p>}
          </form>
        )}
      </Card>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}
