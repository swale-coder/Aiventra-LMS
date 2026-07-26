"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BadgeCheck, XCircle } from "lucide-react";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";

export default function VerifyCertificatePage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<{ valid: boolean; certificate?: any } | null>(null);

  useEffect(() => {
    api.get(`/certificates/verify/${id}`)
      .then((r) => setResult(r.data))
      .catch(() => setResult({ valid: false }));
  }, [id]);

  return (
    <div className="container-iway flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md p-8 text-center">
        {!result ? (
          <p className="text-ink/50">Verifying…</p>
        ) : result.valid ? (
          <>
            <BadgeCheck className="mx-auto text-grow" size={40} />
            <h1 className="mt-4 font-display text-xl font-semibold text-ink">Certificate Verified</h1>
            <p className="mt-1 text-sm text-ink/55">This certificate was issued by IWAY LMS.</p>
            <div className="mt-6 space-y-2 rounded-xl bg-paper p-5 text-left text-sm">
              <Row label="Student" value={result.certificate.student?.name} />
              <Row label="Program" value={result.certificate.course?.title || result.certificate.internship?.title} />
              <Row label="Certificate ID" value={result.certificate.certificateId} mono />
              <Row label="Issue Date" value={new Date(result.certificate.issueDate).toLocaleDateString()} />
            </div>
          </>
        ) : (
          <>
            <XCircle className="mx-auto text-red-500" size={40} />
            <h1 className="mt-4 font-display text-xl font-semibold text-ink">Certificate Not Found</h1>
            <p className="mt-1 text-sm text-ink/55">We couldn't verify a certificate with ID "{id}".</p>
          </>
        )}
      </Card>
    </div>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between border-b border-line pb-2 last:border-0">
      <span className="text-ink/50">{label}</span>
      <span className={`font-medium text-ink ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}
