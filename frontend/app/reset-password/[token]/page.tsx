"use client";

import { useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords don't match");
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: any) {
      setError(err?.friendlyMessage || "This link is invalid or has expired.");
    } finally {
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
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink dark:text-white">Set a new password</h1>

        {done ? (
          <p className="mt-6 rounded-xl bg-grow-light p-4 text-sm text-grow">Password updated! Redirecting you to log in…</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">New Password</label>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70 dark:text-white/70">Confirm Password</label>
              <input type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary dark:border-dark-line dark:bg-dark-bg dark:text-white" />
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">{loading ? "Saving…" : "Reset Password"}</Button>
          </form>
        )}
      </Card>
    </div>
  );
}
