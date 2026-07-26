"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { api, saveSession } from "@/lib/api";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      saveSession(data.token, data.user);
      const dest = data.user.role === "SUPER_ADMIN" ? "/dashboard/admin" : data.user.role === "TRAINER" ? "/dashboard/trainer" : "/dashboard/student";
      window.location.href = dest;
    } catch (err: any) {
      setError(err?.friendlyMessage || err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function demoLogin(demoEmail: string) {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email: demoEmail, password: "Password@123" });
      saveSession(data.token, data.user);
      const dest = data.user.role === "SUPER_ADMIN" ? "/dashboard/admin" : data.user.role === "TRAINER" ? "/dashboard/trainer" : "/dashboard/student";
      window.location.href = dest;
    } catch (err: any) {
      setError(err?.friendlyMessage || err?.response?.data?.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-iway flex min-h-[80vh] items-center justify-center py-16">
      <Card className="w-full max-w-sm p-8">
        <div className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white"><GraduationCap size={18} /></span>
          IWAY LMS
        </div>
        <h1 className="mt-6 font-display text-2xl font-semibold text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink/55">Log in to continue your learning journey.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink/70">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-sm font-medium text-ink/70">Password</label>
              <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
            </div>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-primary" />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Log In"}</Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/55">
          New to IWAY? <Link href="/register" className="font-medium text-primary">Create an account</Link>
        </p>
        <div className="mt-4 space-y-2 rounded-lg bg-primary-light p-3 text-center text-xs text-primary-dark">
          <p>Demo accounts (after running the seed script): password is <code className="font-mono">Password@123</code></p>
          <div className="flex justify-center gap-2 pt-1">
            <button type="button" onClick={() => demoLogin("admin@iway.in")} className="rounded-full bg-white px-3 py-1 font-medium text-primary shadow-sm hover:bg-primary hover:text-white">Admin</button>
            <button type="button" onClick={() => demoLogin("trainer@iway.in")} className="rounded-full bg-white px-3 py-1 font-medium text-primary shadow-sm hover:bg-primary hover:text-white">Trainer</button>
            <button type="button" onClick={() => demoLogin("student@iway.in")} className="rounded-full bg-white px-3 py-1 font-medium text-primary shadow-sm hover:bg-primary hover:text-white">Student</button>
          </div>
        </div>
      </Card>
    </div>
  );
}
