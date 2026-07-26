"use client";

import { useState, FormEvent } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { SectionHeading, Button, Card } from "@/components/ui";
import { api } from "@/lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      await api.post("/contact", form);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Contact Us" title="Talk to the IWAY admissions team" description="Questions about a course, internship, or corporate program? Send us a message." />

      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-5">
          <ContactRow icon={<Mail size={18} />} label="Email" value="hello@iway.in" />
          <ContactRow icon={<Phone size={18} />} label="Phone" value="+91 98765 43210" />
          <ContactRow icon={<MapPin size={18} />} label="Location" value="Ahmedabad, Gujarat, India" />
        </div>

        <Card className="p-8">
          {status === "done" ? (
            <p className="rounded-lg bg-grow-light p-4 text-sm text-grow">Thanks for reaching out — we'll get back to you within one business day.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
                <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
                <Field label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <Button type="submit" disabled={status === "loading"} className="w-full">
                {status === "loading" ? "Sending…" : "Send Message"}
              </Button>
              {status === "error" && <p className="text-xs text-red-500">Something went wrong. Please try again.</p>}
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}

function ContactRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-line bg-white p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">{icon}</span>
      <div>
        <p className="text-xs text-ink/50">{label}</p>
        <p className="text-sm font-medium text-ink">{value}</p>
      </div>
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
