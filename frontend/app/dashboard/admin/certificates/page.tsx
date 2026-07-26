"use client";

import { useEffect, useState, FormEvent } from "react";
import { Palette, Plus, RefreshCw, Download, ShieldCheck } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { adminNavItems } from "@/components/adminNav";
import { Card, Button, Badge } from "@/components/ui";
import { Modal, Field, Select, TextArea } from "@/components/FormKit";
import { api, getUser, fileUrl } from "@/lib/api";

const emptyTemplate = {
  platformName: "IWAY LMS",
  title: "Certificate of Completion",
  bodyText: "This is to certify that {{studentName}} has successfully completed the {{courseName}} program on {{issueDate}}.",
  primaryColor: "#2A4DF5",
  accentColor: "#FF7A45",
  logoUrl: "",
  signatureUrl: "",
  signatureName: "Aiventra AI",
  signatureTitle: "Director, IWAY LMS",
  backgroundStyle: "CLASSIC",
};

export default function AdminCertificatesPage() {
  const [tab, setTab] = useState<"template" | "issued">("template");
  const [template, setTemplate] = useState(emptyTemplate);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [certificates, setCertificates] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [showIssue, setShowIssue] = useState(false);
  const [issueForm, setIssueForm] = useState({ studentId: "", courseId: "" });
  const [issuing, setIssuing] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<number | null>(null);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/certificates/template").then((r) => setTemplate({ ...emptyTemplate, ...r.data.template })).catch(() => {});
    loadCertificates();
    api.get("/users?role=STUDENT").then((r) => setStudents(r.data.users || [])).catch(() => {});
    api.get("/courses?all=true").then((r) => setCourses(r.data.courses || [])).catch(() => {});
  }, []);

  function loadCertificates() {
    api.get("/certificates").then((r) => setCertificates(r.data.certificates || [])).catch(() => {});
  }

  // Debounced live preview: re-renders a sample PDF from the server as the admin edits the design.
  useEffect(() => {
    const t = setTimeout(() => {
      api.post("/certificates/template/preview", template).then((r) => setPreviewUrl(fileUrl(r.data.pdfUrl) + `?t=${Date.now()}`)).catch(() => {});
    }, 700);
    return () => clearTimeout(t);
  }, [template]);

  async function saveTemplate() {
    setSaving(true);
    try {
      await api.put("/certificates/template", template);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to save template");
    } finally {
      setSaving(false);
    }
  }

  async function handleIssue(e: FormEvent) {
    e.preventDefault();
    setIssuing(true);
    try {
      await api.post("/certificates", { studentId: Number(issueForm.studentId), courseId: Number(issueForm.courseId) });
      setShowIssue(false);
      setIssueForm({ studentId: "", courseId: "" });
      loadCertificates();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to issue certificate");
    } finally {
      setIssuing(false);
    }
  }

  async function regenerate(id: number) {
    setRegeneratingId(id);
    try {
      await api.post(`/certificates/${id}/regenerate`);
      loadCertificates();
    } catch (err: any) {
      alert(err?.friendlyMessage || "Failed to regenerate");
    } finally {
      setRegeneratingId(null);
    }
  }

  return (
    <DashboardShell navItems={adminNavItems} roleLabel="Admin">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-semibold text-ink dark:text-white">Certificates</h1>
        <div className="flex gap-2 rounded-full bg-ink/5 p-1 dark:bg-white/5">
          <button onClick={() => setTab("template")} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === "template" ? "bg-white shadow-sm dark:bg-dark-surface" : "text-ink/55 dark:text-white/55"}`}>
            Template Editor
          </button>
          <button onClick={() => setTab("issued")} className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === "issued" ? "bg-white shadow-sm dark:bg-dark-surface" : "text-ink/55 dark:text-white/55"}`}>
            Issued Certificates
          </button>
        </div>
      </div>

      {tab === "template" ? (
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <Card className="space-y-4 p-5">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink dark:text-white"><Palette size={15} /> Design</p>
            <Field label="Platform Name" value={template.platformName} onChange={(v) => setTemplate({ ...template, platformName: v })} />
            <Field label="Certificate Title" value={template.title} onChange={(v) => setTemplate({ ...template, title: v })} />
            <TextArea label="Body Text (use {{studentName}}, {{courseName}}, {{issueDate}}, {{certificateId}})" value={template.bodyText} onChange={(v) => setTemplate({ ...template, bodyText: v })} />
            <div className="grid grid-cols-2 gap-3">
              <ColorField label="Primary Color" value={template.primaryColor} onChange={(v) => setTemplate({ ...template, primaryColor: v })} />
              <ColorField label="Accent Color" value={template.accentColor} onChange={(v) => setTemplate({ ...template, accentColor: v })} />
            </div>
            <Field label="Logo URL (optional)" value={template.logoUrl} onChange={(v) => setTemplate({ ...template, logoUrl: v })} />
            <Field label="Signature Image URL (optional)" value={template.signatureUrl} onChange={(v) => setTemplate({ ...template, signatureUrl: v })} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Signature Name" value={template.signatureName} onChange={(v) => setTemplate({ ...template, signatureName: v })} />
              <Field label="Signature Title" value={template.signatureTitle} onChange={(v) => setTemplate({ ...template, signatureTitle: v })} />
            </div>
            <Select label="Background Style" value={template.backgroundStyle} onChange={(v) => setTemplate({ ...template, backgroundStyle: v })}
              options={[{ value: "CLASSIC", label: "Classic (accent corners)" }, { value: "MODERN", label: "Modern" }, { value: "MINIMAL", label: "Minimal" }]} />

            <Button onClick={saveTemplate} disabled={saving} className="w-full">
              {saving ? "Saving…" : saved ? "Saved ✓" : "Save Template"}
            </Button>
            <p className="text-xs text-ink/40 dark:text-white/40">
              Saving updates the design for all future certificates. Already-issued certificates keep their original PDF unless you regenerate them from the "Issued Certificates" tab.
            </p>
          </Card>

          <Card className="flex flex-col overflow-hidden p-4">
            <p className="mb-3 text-sm font-semibold text-ink dark:text-white">Live Preview</p>
            {previewUrl ? (
              <iframe key={previewUrl} src={previewUrl} className="h-[520px] w-full rounded-xl border border-line dark:border-dark-line" title="Certificate preview" />
            ) : (
              <div className="flex h-[520px] items-center justify-center rounded-xl border border-dashed border-line text-sm text-ink/40 dark:border-dark-line dark:text-white/40">
                Rendering preview…
              </div>
            )}
          </Card>
        </div>
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <Button onClick={() => setShowIssue(true)} className="gap-1.5"><Plus size={15} /> Issue Certificate</Button>
          </div>
          <Card className="overflow-hidden">
            {certificates.length === 0 ? (
              <p className="p-8 text-center text-sm text-ink/55 dark:text-white/55">No certificates issued yet.</p>
            ) : (
              <div className="divide-y divide-line dark:divide-dark-line">
                {certificates.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-ink dark:text-white">{c.student?.name}</p>
                      <p className="text-xs text-ink/50 dark:text-white/50">{c.course?.title || c.internship?.title}</p>
                      <p className="font-mono text-xs text-ink/35 dark:text-white/35">{c.certificateId}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="grow">{new Date(c.issueDate).toLocaleDateString()}</Badge>
                      {c.pdfUrl && (
                        <a href={fileUrl(c.pdfUrl)} target="_blank" rel="noreferrer">
                          <Button variant="outline" className="gap-1.5"><Download size={13} /> PDF</Button>
                        </a>
                      )}
                      <a href={`/verify-certificate/${c.certificateId}`} target="_blank" rel="noreferrer">
                        <Button variant="ghost" className="gap-1.5"><ShieldCheck size={13} /> Verify</Button>
                      </a>
                      <Button variant="ghost" onClick={() => regenerate(c.id)} disabled={regeneratingId === c.id} className="gap-1.5">
                        <RefreshCw size={13} className={regeneratingId === c.id ? "animate-spin" : ""} /> Regenerate
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      {showIssue && (
        <Modal onClose={() => setShowIssue(false)} title="Issue Certificate">
          <form onSubmit={handleIssue} className="space-y-4">
            <Select label="Student" value={issueForm.studentId} onChange={(v) => setIssueForm({ ...issueForm, studentId: v })}
              options={students.map((s) => ({ value: String(s.id), label: `${s.name} (${s.email})` }))} />
            <Select label="Course" value={issueForm.courseId} onChange={(v) => setIssueForm({ ...issueForm, courseId: v })}
              options={courses.map((c: any) => ({ value: String(c.id), label: c.title }))} />
            <Button type="submit" disabled={issuing} className="w-full">{issuing ? "Issuing…" : "Issue Certificate"}</Button>
          </form>
        </Modal>
      )}
    </DashboardShell>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-1.5 dark:border-dark-line">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-7 w-9 cursor-pointer border-0 bg-transparent p-0" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-sm outline-none dark:text-white" />
      </div>
    </div>
  );
}
