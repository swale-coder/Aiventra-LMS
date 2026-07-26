"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { GraduationCap, ArrowLeft } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
    } finally {
      setSent(true);
      setLoading(false);
    }
  }

  return (
    <div className="container-iway flex min-h-[80vh] items-center justify-center py-16">
      <Card className="w-full max-w-sm p-8">
        <div className="flex items-center gap-2 font-display text-lg font-bold text-ink dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white"><GraduationCap size={18} /></span>
          IWAY LMS
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink dark:text-white">Forgot password</h1>
        <p className="mt-1 text-sm text-ink/55 dark:text-white/55">We'll email you a link to reset it.</p>

        {sent ? (
          <p className="mt-6 rounded-xl bg-grow-light p-4 text-sm text-grow">
            If that email is registered, a reset link is on its way. Check your inbox (and the server console, if running in dev mode without SMTP configured).
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
            </div>
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Sending…" : "Send reset link"}</Button>
          </form>
        )}

        <Link href="/login" className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={14} /> Back to log in
        </Link>
      </Card>
    </div>
  );
}
