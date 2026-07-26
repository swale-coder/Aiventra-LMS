"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, LinkButton } from "@/components/ui";
import { api } from "@/lib/api";

export default function VerifyEmailPage() {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get(`/auth/verify-email/${token}`)
      .then((r) => {
        setStatus("ok");
        setMessage(r.data.message);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err?.friendlyMessage || "This verification link is invalid or has expired.");
      });
  }, [token]);

  return (
    <div className="container-iway flex min-h-[70vh] items-center justify-center py-16">
      <Card className="w-full max-w-md p-10 text-center">
        {status === "loading" && <p className="text-ink/50 dark:text-white/50">Verifying your email…</p>}
        {status === "ok" && (
          <>
            <CheckCircle2 className="mx-auto text-grow" size={40} />
            <h1 className="mt-4 font-display text-xl font-semibold text-ink dark:text-white">Email Verified</h1>
            <p className="mt-1 text-sm text-ink/55 dark:text-white/55">{message}</p>
            <LinkButton href="/login" variant="primary" className="mt-6">Log In</LinkButton>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="mx-auto text-red-500" size={40} />
            <h1 className="mt-4 font-display text-xl font-semibold text-ink dark:text-white">Verification Failed</h1>
            <p className="mt-1 text-sm text-ink/55 dark:text-white/55">{message}</p>
            <Link href="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">Back to log in</Link>
          </>
        )}
      </Card>
    </div>
  );
}
