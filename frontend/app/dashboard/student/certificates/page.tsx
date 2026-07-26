"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, ShieldCheck, FileDown } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { studentNavItems } from "@/components/studentNav";
import { Card, Button } from "@/components/ui";
import { api, getUser, fileUrl } from "@/lib/api";

export default function StudentCertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);

  useEffect(() => {
    if (!getUser()) return;
    api.get("/certificates/me").then((r) => setCertificates(r.data.certificates || [])).catch(() => {});
  }, []);

  return (
    <DashboardShell navItems={studentNavItems} roleLabel="Student">
      <h1 className="mb-6 font-display text-xl font-semibold text-ink dark:text-white">My Certificates</h1>

      {certificates.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink/55 dark:text-white/55">
          Certificates appear here automatically once a course or internship is marked complete by your Admin.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {certificates.map((c) => (
            <Card key={c.id} className="overflow-hidden">
              <div className="flex items-center gap-4 border-b border-line p-5 dark:border-dark-line">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-light text-accent">
                  <Award size={22} />
                </span>
                <div>
                  <p className="font-display font-semibold text-ink dark:text-white">{c.course?.title || c.internship?.title}</p>
                  <p className="font-mono text-xs text-ink/45 dark:text-white/45">{c.certificateId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-4">
                {c.pdfUrl && (
                  <a href={fileUrl(c.pdfUrl)} target="_blank" rel="noreferrer" className="flex-1">
                    <Button variant="primary" className="w-full gap-1.5"><FileDown size={14} /> Download PDF</Button>
                  </a>
                )}
                <Link href={`/verify-certificate/${c.certificateId}`} target="_blank" className="flex-1">
                  <Button variant="outline" className="w-full gap-1.5"><ShieldCheck size={14} /> Verify</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
